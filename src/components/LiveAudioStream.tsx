import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Radio,
  RefreshCw,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';

type StreamMode = 'external' | 'builtin';
type PlaybackStatus = 'idle' | 'connecting' | 'live' | 'error';

interface SavedStreamConfig {
  mode: StreamMode;
  streamUrl: string;
  feedLabel: string;
  useServerRelay: boolean;
}

interface StreamServerConfig {
  defaultStreamUrl: string;
  buttIngestConfigured: boolean;
  buttMountPath: string;
}

interface StreamProbeInfo {
  online: boolean;
  contentType?: string;
  stationName?: string;
  bitrate?: string;
  listeners?: number;
  error?: string;
}

const STORAGE_KEY = 'va3rci_audio_stream_v1';
const DEFAULT_FEED_LABEL = 'VA3RCI Toronto 70cm Repeater · 444.800 MHz';

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function formatDuration(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function loadSavedConfig(): SavedStreamConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedStreamConfig>;
      return {
        mode: parsed.mode === 'builtin' ? 'builtin' : 'external',
        streamUrl: typeof parsed.streamUrl === 'string' ? parsed.streamUrl : '',
        feedLabel:
          typeof parsed.feedLabel === 'string' && parsed.feedLabel.trim()
            ? parsed.feedLabel
            : DEFAULT_FEED_LABEL,
        useServerRelay:
          typeof parsed.useServerRelay === 'boolean' ? parsed.useServerRelay : true,
      };
    }
  } catch {
    // Ignore malformed storage
  }
  return {
    mode: 'external',
    streamUrl: '',
    feedLabel: DEFAULT_FEED_LABEL,
    useServerRelay: true,
  };
}

export const LiveAudioStream: React.FC = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [savedConfig] = useState<SavedStreamConfig>(loadSavedConfig);

  const [serverConfig, setServerConfig] = useState<StreamServerConfig>({
    defaultStreamUrl: '',
    buttIngestConfigured: false,
    buttMountPath: '/api/butt/va3rci',
  });

  const [playbackStatus, setPlaybackStatus] = useState<PlaybackStatus>('idle');
  const [playbackError, setPlaybackError] = useState<string>('');
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [volume, setVolume] = useState<number>(0.85);
  const [muted, setMuted] = useState<boolean>(false);

  const [probeInfo, setProbeInfo] = useState<StreamProbeInfo | null>(null);
  const [probing, setProbing] = useState<boolean>(false);

  const effectiveStreamUrl =
    serverConfig.defaultStreamUrl.trim() || savedConfig.streamUrl.trim();

  const isSourceReady =
    savedConfig.mode === 'builtin'
      ? Boolean(probeInfo?.online)
      : isValidHttpUrl(effectiveStreamUrl);

  const audioSourceUrl = useMemo(() => {
    if (savedConfig.mode === 'builtin') {
      return `${serverConfig.buttMountPath}?t=${Date.now()}`;
    }
    if (!isValidHttpUrl(effectiveStreamUrl)) {
      return '';
    }
    const parsed = new URL(effectiveStreamUrl);
    const shouldProxy =
      savedConfig.useServerRelay ||
      (typeof window !== 'undefined' &&
        window.location.protocol === 'https:' &&
        parsed.protocol === 'http:');
    if (shouldProxy) {
      return `/api/stream-proxy?url=${encodeURIComponent(effectiveStreamUrl)}`;
    }
    return effectiveStreamUrl;
  }, [
    savedConfig.mode,
    savedConfig.useServerRelay,
    effectiveStreamUrl,
    serverConfig.buttMountPath,
  ]);

  const checkStreamStatus = useCallback(async () => {
    const targetMode = savedConfig.mode;
    const targetUrl = effectiveStreamUrl.trim();

    if (targetMode === 'external' && !isValidHttpUrl(targetUrl)) {
      setProbeInfo(null);
      return;
    }

    setProbing(true);
    try {
      const endpoint =
        targetMode === 'builtin'
          ? '/api/butt/va3rci/status'
          : `/api/stream-info?url=${encodeURIComponent(targetUrl)}`;
      const response = await fetch(endpoint, { cache: 'no-store' });
      const data = (await response.json()) as StreamProbeInfo;
      setProbeInfo(data);
    } catch {
      setProbeInfo({
        online: false,
        error: 'Unable to check remote stream status.',
      });
    } finally {
      setProbing(false);
    }
  }, [savedConfig.mode, effectiveStreamUrl]);

  useEffect(() => {
    let active = true;
    fetch('/api/stream-config', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: StreamServerConfig | null) => {
        if (!active || !data) return;
        setServerConfig(data);
      })
      .catch(() => {
        // Ignore config fetch failures in offline/static mode
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (savedConfig.mode === 'builtin' || isValidHttpUrl(effectiveStreamUrl)) {
      void checkStreamStatus();
    }
  }, [savedConfig.mode, effectiveStreamUrl, checkStreamStatus]);

  useEffect(() => {
    if (playbackStatus !== 'live') {
      return;
    }
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [playbackStatus]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = muted ? 0 : volume;
      audioRef.current.muted = muted;
    }
  }, [volume, muted]);

  const stopPlayback = useCallback(() => {
    const el = audioRef.current;
    if (el) {
      el.pause();
      el.removeAttribute('src');
      el.load();
    }
    setPlaybackStatus('idle');
    setElapsedSeconds(0);
  }, []);

  const startPlayback = useCallback(async () => {
    setPlaybackError('');
    if (savedConfig.mode === 'external' && !isValidHttpUrl(effectiveStreamUrl)) {
      setPlaybackError('Live audio stream URL is not currently configured.');
      return;
    }

    const el = audioRef.current;
    if (!el) return;

    const baseSrc =
      savedConfig.mode === 'builtin'
        ? `${serverConfig.buttMountPath}?t=${Date.now()}`
        : audioSourceUrl;

    if (!baseSrc) return;

    const src =
      savedConfig.mode === 'external' && baseSrc.startsWith('/api/stream-proxy')
        ? `${baseSrc}&_t=${Date.now()}`
        : baseSrc;

    setPlaybackStatus('connecting');
    setElapsedSeconds(0);
    el.src = src;
    el.volume = muted ? 0 : volume;
    el.muted = muted;

    try {
      await el.play();
    } catch {
      setPlaybackStatus('error');
      setPlaybackError(
        savedConfig.mode === 'builtin'
          ? 'Live repeater stream is currently offline.'
          : 'Unable to play stream. The repeater feed may be temporarily offline.'
      );
      void checkStreamStatus();
    }
  }, [
    savedConfig.mode,
    effectiveStreamUrl,
    serverConfig.buttMountPath,
    audioSourceUrl,
    muted,
    volume,
    checkStreamStatus,
  ]);

  const handleTogglePlay = () => {
    if (playbackStatus === 'live' || playbackStatus === 'connecting') {
      stopPlayback();
    } else {
      void startPlayback();
    }
  };

  const statusText = (() => {
    if (playbackStatus === 'live') return 'Live Audio';
    if (playbackStatus === 'connecting') return 'Connecting...';
    if (playbackStatus === 'error') return 'Stream Unavailable';
    if (probeInfo?.online) return 'Stream Ready';
    if (savedConfig.mode === 'builtin') return 'Feed Offline';
    if (!effectiveStreamUrl) return 'Stream Offline';
    if (probeInfo && !probeInfo.online) return 'Feed Offline';
    return 'Ready';
  })();

  const displayTitle =
    probeInfo?.stationName &&
    probeInfo.stationName.trim().toLowerCase() !== 'no name'
      ? probeInfo.stationName
      : savedConfig.feedLabel;

  return (
    <section
      id="live-audio"
      className="mx-auto max-w-[1200px] px-6 pt-2 pb-14"
    >
      <audio
        ref={audioRef}
        preload="none"
        onPlaying={() => {
          setPlaybackStatus('live');
          setPlaybackError('');
        }}
        onWaiting={() => {
          setPlaybackStatus((prev) => (prev === 'idle' ? 'idle' : 'connecting'));
        }}
        onEnded={() => {
          setPlaybackStatus('idle');
          setElapsedSeconds(0);
        }}
        onError={() => {
          setPlaybackStatus('error');
          setPlaybackError(
            'Could not connect to the repeater audio stream. Please try again shortly.'
          );
        }}
      />

      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={handleTogglePlay}
              className={`inline-flex items-center justify-center gap-2.5 whitespace-nowrap shrink-0 rounded-lg px-5 py-3 text-sm font-semibold text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                playbackStatus === 'live' || playbackStatus === 'connecting'
                  ? 'bg-red-700 hover:bg-red-800 focus-visible:ring-red-600'
                  : 'bg-blue-900 hover:bg-blue-800 focus-visible:ring-blue-700'
              }`}
            >
              {playbackStatus === 'live' || playbackStatus === 'connecting' ? (
                <>
                  <Square className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>Stop Stream</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>Listen Live</span>
                </>
              )}
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <Radio className="h-4 w-4 shrink-0 text-blue-800" aria-hidden="true" />
                <h3 className="font-display text-base font-semibold text-slate-900 truncate">
                  {displayTitle}
                </h3>
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-600 tabular-nums">
                <span
                  className={
                    playbackStatus === 'live'
                      ? 'font-semibold text-emerald-700'
                      : playbackStatus === 'error'
                        ? 'font-semibold text-red-700'
                        : 'font-medium text-slate-700'
                  }
                >
                  {statusText}
                </span>
                {playbackStatus === 'live' && (
                  <>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className="font-mono text-slate-700">
                      {formatDuration(elapsedSeconds)}
                    </span>
                  </>
                )}
                {probeInfo?.bitrate && (
                  <>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className="font-mono">{probeInfo.bitrate} kbps</span>
                  </>
                )}
                {probeInfo?.contentType && (
                  <>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className="font-mono">{probeInfo.contentType}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMuted((prev) => !prev)}
                aria-label={muted ? 'Unmute stream audio' : 'Mute stream audio'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900 cursor-pointer"
              >
                {muted || volume === 0 ? (
                  <VolumeX className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                aria-label="Stream volume"
                onChange={(e) => {
                  const next = Number(e.target.value);
                  setVolume(next);
                  if (next > 0 && muted) setMuted(false);
                }}
                className="w-24 accent-blue-900 cursor-pointer"
              />
              <span className="w-9 text-right font-mono text-xs text-slate-600 tabular-nums">
                {Math.round((muted ? 0 : volume) * 100)}%
              </span>
            </div>

            <button
              type="button"
              onClick={() => void checkStreamStatus()}
              disabled={probing || (!isSourceReady && savedConfig.mode === 'external' && !effectiveStreamUrl)}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:border-slate-300 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${probing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Check Feed</span>
            </button>
          </div>
        </div>

        {(playbackError || (probeInfo && !probeInfo.online && probeInfo.error && effectiveStreamUrl)) && (
          <p className="mt-4 text-xs text-red-700">
            {playbackError || probeInfo?.error}
          </p>
        )}
      </div>
    </section>
  );
};
