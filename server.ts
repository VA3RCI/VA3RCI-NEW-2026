import 'dotenv/config';
import crypto from 'node:crypto';
import dns from 'node:dns/promises';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MOUNT_PATTERN = /^[a-zA-Z0-9_-]{1,32}$/;
const MAX_REDIRECTS = 3;
const MAX_LISTENERS_PER_MOUNT = 100;
const RING_BUFFER_MAX_BYTES = 32 * 1024;
const LISTENER_BACKPRESSURE_LIMIT = 512 * 1024;

interface ActiveButtMount {
  mount: string;
  contentType: string;
  stationName: string;
  bitrate: string;
  description: string;
  startedAt: string;
  listeners: Set<Response>;
  recentChunks: Buffer[];
  recentBytes: number;
}

const activeMounts = new Map<string, ActiveButtMount>();

function isDisallowedIpv4(ip: string): boolean {
  const parts = ip.split('.').map((part) => Number(part));
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
  if (a === 127) return true; // 127.0.0.0/8 loopback
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local / metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12 private
  if (a === 192 && b === 0 && parts[2] === 0) return true; // 192.0.0.0/24
  if (a === 192 && b === 168) return true; // 192.168.0.0/16 private
  if (a >= 224) return true; // multicast & reserved
  return false;
}

function isDisallowedIp(rawIp: string): boolean {
  const ip = rawIp.trim().toLowerCase();
  const version = net.isIP(ip);
  if (version === 4) {
    return isDisallowedIpv4(ip);
  }
  if (version === 6) {
    if (ip === '::' || ip === '::1') return true;
    if (ip.startsWith('::ffff:')) {
      const mappedV4 = ip.slice(7);
      if (net.isIPv4(mappedV4)) {
        return isDisallowedIpv4(mappedV4);
      }
      return true;
    }
    if (ip.startsWith('fc') || ip.startsWith('fd')) return true; // fc00::/7 ULA
    if (
      ip.startsWith('fe8') ||
      ip.startsWith('fe9') ||
      ip.startsWith('fea') ||
      ip.startsWith('feb')
    ) {
      return true; // fe80::/10 link-local
    }
    if (ip.startsWith('ff')) return true; // multicast
    return false;
  }
  return true;
}

async function validateExternalStreamUrl(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('Invalid stream URL format.');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http:// and https:// stream URLs are supported.');
  }

  if (parsed.username || parsed.password) {
    throw new Error('Stream URL must not contain embedded credentials.');
  }

  const hostname = parsed.hostname.toLowerCase();
  if (
    !hostname ||
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal')
  ) {
    throw new Error('Private or local network hostnames are not permitted.');
  }

  if (net.isIP(hostname) !== 0) {
    if (isDisallowedIp(hostname)) {
      throw new Error('Private or loopback IP addresses are not permitted.');
    }
    return parsed;
  }

  const records = await dns.lookup(hostname, { all: true });
  if (!records || records.length === 0) {
    throw new Error('Unable to resolve stream host.');
  }
  for (const record of records) {
    if (isDisallowedIp(record.address)) {
      throw new Error('Stream host resolved to a restricted network address.');
    }
  }
  return parsed;
}

function isAudioStreamResponse(headers: http.IncomingHttpHeaders): boolean {
  const rawType = String(headers['content-type'] || '').toLowerCase().split(';')[0].trim();
  if (rawType.startsWith('audio/')) return true;
  if (rawType === 'application/ogg') return true;
  if (
    rawType === 'application/octet-stream' &&
    Boolean(headers['icy-name'] || headers['icy-br'] || headers['ice-audio-info'])
  ) {
    return true;
  }
  return false;
}

function timingSafePasswordMatch(candidate: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(candidate).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

function openUpstreamAudioRequest(
  targetUrl: URL,
  redirectCount: number,
  onSuccess: (upstreamRes: http.IncomingMessage) => void,
  onError: (statusCode: number, message: string) => void,
  onRequestCreated?: (req: http.ClientRequest) => void
): http.ClientRequest {
  const transport = targetUrl.protocol === 'https:' ? https : http;
  const req = transport.request(
    targetUrl,
    {
      method: 'GET',
      timeout: 10000,
      headers: {
        'User-Agent': 'VA3RCI-StreamRelay/1.0',
        Accept: 'audio/*, application/ogg;q=0.9, */*;q=0.1',
        'Icy-MetaData': '0',
      },
    },
    (upstreamRes) => {
      // Clear connection timeout once upstream responds so long-lived streams stay open
      req.setTimeout(0);
      upstreamRes.socket?.setTimeout(0);
      const status = upstreamRes.statusCode || 0;
      if (status >= 300 && status < 400 && upstreamRes.headers.location) {
        upstreamRes.resume();
        if (redirectCount >= MAX_REDIRECTS) {
          onError(502, 'Too many redirects from audio stream.');
          return;
        }
        let nextUrlStr = '';
        try {
          nextUrlStr = new URL(upstreamRes.headers.location, targetUrl).toString();
        } catch {
          onError(502, 'Invalid redirect URL from audio stream.');
          return;
        }
        validateExternalStreamUrl(nextUrlStr)
          .then((validatedNext) => {
            const nextReq = openUpstreamAudioRequest(
              validatedNext,
              redirectCount + 1,
              onSuccess,
              onError,
              onRequestCreated
            );
            onRequestCreated?.(nextReq);
          })
          .catch((err: unknown) => {
            const msg = err instanceof Error ? err.message : 'Redirect target rejected.';
            onError(400, msg);
          });
        return;
      }

      if (status < 200 || status >= 300) {
        upstreamRes.resume();
        onError(502, `Audio stream returned HTTP ${status}.`);
        return;
      }

      if (!isAudioStreamResponse(upstreamRes.headers)) {
        upstreamRes.resume();
        onError(415, 'Remote URL did not return a valid audio stream.');
        return;
      }

      onSuccess(upstreamRes);
    }
  );

  req.on('timeout', () => {
    req.destroy(new Error('Upstream stream timed out.'));
  });

  req.on('error', (err) => {
    onError(502, err.message || 'Unable to connect to remote audio stream.');
  });

  req.end();
  onRequestCreated?.(req);
  return req;
}

async function createServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  const getConfiguredStreamUrl = (): string =>
    (process.env.STREAM_URL || '').trim() || 'http://72.12.165.194:8005/stream';

  // Server-only live probe (never exposes the upstream IP/URL to browsers)
  app.get('/api/live-status', async (_req: Request, res: Response) => {
    const activeMount = activeMounts.get('va3rci');
    if (activeMount) {
      res.setHeader('Cache-Control', 'no-store');
      res.json({
        online: true,
        contentType: activeMount.contentType,
        stationName:
          activeMount.stationName.trim().toLowerCase() === 'no name'
            ? ''
            : activeMount.stationName,
        bitrate: activeMount.bitrate,
        description: activeMount.description,
      });
      return;
    }

    const rawUrl = getConfiguredStreamUrl();
    if (!rawUrl) {
      res.status(503).json({ online: false, error: 'Live audio stream is not configured.' });
      return;
    }

    let targetUrl: URL;
    try {
      targetUrl = await validateExternalStreamUrl(rawUrl);
    } catch {
      res.status(400).json({ online: false, error: 'Configured audio stream is invalid.' });
      return;
    }

    let settled = false;
    let activeReq: http.ClientRequest | null = null;
    activeReq = openUpstreamAudioRequest(
      targetUrl,
      0,
      (upstreamRes) => {
        if (settled) {
          upstreamRes.destroy();
          return;
        }
        settled = true;
        const headers = upstreamRes.headers;
        const contentType = String(headers['content-type'] || 'audio/mpeg').split(';')[0].trim();
        const rawStationName = String(headers['icy-name'] || headers['ice-name'] || '').trim();
        const stationName =
          rawStationName.toLowerCase() === 'no name' ? '' : rawStationName;
        const bitrate = String(headers['icy-br'] || headers['ice-bitrate'] || '')
          .split(',')[0]
          .trim();
        const description = String(
          headers['icy-description'] || headers['ice-description'] || ''
        ).trim();
        upstreamRes.destroy();
        res.setHeader('Cache-Control', 'no-store');
        res.json({
          online: true,
          contentType,
          stationName,
          bitrate,
          description,
        });
      },
      (statusCode) => {
        if (settled) return;
        settled = true;
        res.status(statusCode).json({ online: false, error: 'Repeater audio feed is offline.' });
      },
      (created) => {
        activeReq = created;
      }
    );

    res.on('close', () => {
      if (!settled && !res.writableEnded) {
        settled = true;
        activeReq?.destroy();
      }
    });
  });

  // Server-only live audio stream relay (keeps streaming PC IP completely private)
  app.get('/api/live-stream', async (req: Request, res: Response) => {
    const activeMount = activeMounts.get('va3rci');
    if (activeMount) {
      if (activeMount.listeners.size >= MAX_LISTENERS_PER_MOUNT) {
        res.status(503).json({ error: 'Listener limit reached for this stream.' });
        return;
      }
      res.status(200);
      res.setHeader('Content-Type', activeMount.contentType);
      res.setHeader('Cache-Control', 'no-store, no-cache');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      for (const chunk of activeMount.recentChunks) {
        res.write(chunk);
      }
      activeMount.listeners.add(res);
      res.on('close', () => {
        activeMount.listeners.delete(res);
      });
      return;
    }

    const rawUrl = getConfiguredStreamUrl();
    if (!rawUrl) {
      res.status(503).json({ error: 'Live audio stream is not configured.' });
      return;
    }

    let targetUrl: URL;
    try {
      targetUrl = await validateExternalStreamUrl(rawUrl);
    } catch {
      res.status(400).json({ error: 'Configured audio stream is invalid.' });
      return;
    }

    let activeUpstreamRes: http.IncomingMessage | null = null;
    let activeUpstreamReq: http.ClientRequest | null = null;
    let headersSent = false;

    activeUpstreamReq = openUpstreamAudioRequest(
      targetUrl,
      0,
      (upstreamRes) => {
        activeUpstreamRes = upstreamRes;
        const contentType = String(upstreamRes.headers['content-type'] || 'audio/mpeg');
        res.status(200);
        res.setHeader('Content-Type', contentType);
        res.setHeader('Cache-Control', 'no-store, no-cache');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        headersSent = true;

        upstreamRes.on('data', (chunk: Buffer) => {
          if (res.writableEnded || res.destroyed) return;
          res.write(chunk);
        });

        upstreamRes.on('end', () => {
          if (!res.writableEnded) {
            res.end();
          }
        });

        upstreamRes.on('error', () => {
          if (!res.writableEnded) {
            res.end();
          }
        });
      },
      (statusCode) => {
        if (!headersSent && !res.headersSent) {
          res.status(statusCode).json({ error: 'Repeater audio feed is currently offline.' });
        } else if (!res.writableEnded) {
          res.end();
        }
      },
      (created) => {
        activeUpstreamReq = created;
      }
    );

    res.on('close', () => {
      if (!res.writableEnded) {
        if (activeUpstreamRes) {
          activeUpstreamRes.destroy();
        }
        activeUpstreamReq?.destroy();
      }
    });
  });

  // Built-in BUTT Icecast-compatible status endpoint
  app.get('/api/butt/:mount/status', (req: Request, res: Response) => {
    const mount = String(req.params.mount || '');
    if (!MOUNT_PATTERN.test(mount)) {
      res.status(400).json({ error: 'Invalid mount name.' });
      return;
    }

    const active = activeMounts.get(mount);
    res.setHeader('Cache-Control', 'no-store');
    if (!active) {
      res.json({
        online: false,
        mount,
        listeners: 0,
      });
      return;
    }

    res.json({
      online: true,
      mount: active.mount,
      contentType: active.contentType,
      stationName: active.stationName,
      bitrate: active.bitrate,
      description: active.description,
      startedAt: active.startedAt,
      listeners: active.listeners.size,
    });
  });

  // Built-in BUTT Icecast-compatible HTTP PUT ingest endpoint
  app.put('/api/butt/:mount', (req: Request, res: Response) => {
    const mount = String(req.params.mount || '');
    if (!MOUNT_PATTERN.test(mount)) {
      res.status(400).json({ error: 'Invalid mount name.' });
      return;
    }

    const configuredPassword = (process.env.BUTT_INGEST_PASSWORD || '').trim();
    if (!configuredPassword) {
      res.status(503).json({
        error: 'Direct BUTT ingest is disabled until BUTT_INGEST_PASSWORD is configured.',
      });
      return;
    }

    const authHeader = String(req.headers.authorization || '');
    if (!authHeader.startsWith('Basic ')) {
      res.setHeader('WWW-Authenticate', 'Basic realm="VA3RCI BUTT Ingest"');
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    let decoded = '';
    try {
      decoded = Buffer.from(authHeader.slice(6), 'base64').toString('utf8');
    } catch {
      res.status(401).json({ error: 'Invalid credentials.' });
      return;
    }

    const colonIdx = decoded.indexOf(':');
    const providedPassword = colonIdx >= 0 ? decoded.slice(colonIdx + 1) : decoded;
    if (!timingSafePasswordMatch(providedPassword, configuredPassword)) {
      res.status(403).json({ error: 'Invalid BUTT ingest password.' });
      return;
    }

    if (activeMounts.has(mount)) {
      res.status(409).json({ error: 'A source stream is already active on this mount.' });
      return;
    }

    const rawContentType = String(req.headers['content-type'] || 'audio/mpeg')
      .split(';')[0]
      .trim()
      .toLowerCase();
    const contentType = rawContentType.startsWith('audio/') || rawContentType === 'application/ogg'
      ? rawContentType
      : 'audio/mpeg';

    const state: ActiveButtMount = {
      mount,
      contentType,
      stationName: String(req.headers['ice-name'] || 'VA3RCI Toronto 70cm Repeater').slice(0, 120),
      bitrate: String(req.headers['ice-bitrate'] || req.headers['icy-br'] || '').slice(0, 32),
      description: String(req.headers['ice-description'] || '').slice(0, 200),
      startedAt: new Date().toISOString(),
      listeners: new Set<Response>(),
      recentChunks: [],
      recentBytes: 0,
    };

    activeMounts.set(mount, state);

    // Tell BUTT (Icecast PUT client) that stream ingest is accepted
    if (req.headers.expect === '100-continue') {
      res.writeContinue();
    }

    req.on('data', (chunk: Buffer) => {
      state.recentChunks.push(chunk);
      state.recentBytes += chunk.length;
      while (state.recentBytes > RING_BUFFER_MAX_BYTES && state.recentChunks.length > 1) {
        const removed = state.recentChunks.shift();
        if (removed) state.recentBytes -= removed.length;
      }

      for (const listener of state.listeners) {
        if (listener.writableEnded || listener.destroyed) {
          state.listeners.delete(listener);
          continue;
        }
        if (listener.writableLength > LISTENER_BACKPRESSURE_LIMIT) {
          state.listeners.delete(listener);
          listener.end();
          continue;
        }
        listener.write(chunk);
      }
    });

    const cleanupMount = () => {
      const current = activeMounts.get(mount);
      if (current === state) {
        activeMounts.delete(mount);
      }
      for (const listener of state.listeners) {
        if (!listener.writableEnded) {
          listener.end();
        }
      }
      state.listeners.clear();
    };

    req.on('end', () => {
      cleanupMount();
      if (!res.headersSent) {
        res.status(200).end();
      }
    });

    req.on('close', cleanupMount);
    req.on('error', cleanupMount);
  });

  // Built-in BUTT Icecast-compatible listener playback endpoint
  app.get('/api/butt/:mount', (req: Request, res: Response) => {
    const mount = String(req.params.mount || '');
    if (!MOUNT_PATTERN.test(mount)) {
      res.status(400).json({ error: 'Invalid mount name.' });
      return;
    }

    const active = activeMounts.get(mount);
    if (!active) {
      res.status(404).json({ error: 'BUTT stream is currently offline.' });
      return;
    }

    if (active.listeners.size >= MAX_LISTENERS_PER_MOUNT) {
      res.status(503).json({ error: 'Listener limit reached for this stream.' });
      return;
    }

    res.status(200);
    res.setHeader('Content-Type', active.contentType);
    res.setHeader('Cache-Control', 'no-store, no-cache');
    res.setHeader('X-Content-Type-Options', 'nosniff');

    for (const chunk of active.recentChunks) {
      res.write(chunk);
    }

    active.listeners.add(res);
    req.on('close', () => {
      active.listeners.delete(res);
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VA3RCI server listening on port ${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
