import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Play,
  Radio,
  RefreshCw,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { MPEGDecoder as MPEGDecoderType } from 'mpg123-decoder';

type PlaybackStatus = 'idle' | 'connecting' | 'live' | 'error';

interface StreamProbeInfo {
  online: boolean;
  contentType?: string;
  stationName?: string;
  bitrate?: string;
  error?: string;
}

const DEFAULT_FEED_LABEL = 'VA3RCI Toronto 70cm Repeater · 444.800 MHz';
const LIVE_STREAM_URL = 'https://stream.va3rci.org/stream';
const MIN_DB = -54;
const DB_READOUT_OFFSET = 10;
const MOBILE_METER_LEAD_SEC = 1.0;

const VU_CX = 90;
const VU_CY = 114;
const VU_ARC_R = 76;
const VU_MIN_DEG = -44;
const VU_MAX_DEG = 44;
const VU_ZERO_DEG = 17;

interface VuTick {
  deg: number;
  label?: string;
  major?: boolean;
  red?: boolean;
}

const VU_TICKS: VuTick[] = [
  { deg: -44, label: '-20', major: true },
  { deg: -36 },
  { deg: -28, label: '-10', major: true },
  { deg: -22 },
  { deg: -17, label: '-7', major: true },
  { deg: -9, label: '-5', major: true },
  { deg: 0, label: '-3', major: true },
  { deg: 11 },
  { deg: 17, label: '0', major: true },
  { deg: 26, red: true },
  { deg: 35, red: true },
  { deg: 44, label: '+3', major: true, red: true },
];

function vuPoint(deg: number, radius: number): { x: number; y: number } {
  const rad = (deg * Math.PI) / 180;
  return {
    x: VU_CX + radius * Math.sin(rad),
    y: VU_CY - radius * Math.cos(rad),
  };
}

function vuArcPath(startDeg: number, endDeg: number, radius: number): string {
  const start = vuPoint(startDeg, radius);
  const end = vuPoint(endDeg, radius);
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius} ${radius} 0 0 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

interface MeterState {
  avgLevel: number;
  peakLevel: number;
  db: number;
}

const IDLE_METER: MeterState = { avgLevel: 0, peakLevel: 0, db: -60 };

interface MeterSample {
  timeSec: number;
  rmsDb: number;
  peakDb: number;
}

function isAppleMobileDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  if (/iPad|iPhone|iPod/.test(ua)) return true;
  return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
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

export const LiveAudioStream: React.FC = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sampleBufferRef = useRef<Float32Array<ArrayBuffer> | null>(null);
  const byteFallbackBufferRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const mobileMeterAbortRef = useRef<AbortController | null>(null);
  const mobileMeterQueueRef = useRef<MeterSample[]>([]);
  const lastMobileSampleRef = useRef<{
    rmsDb: number;
    peakDb: number;
    at: number;
  }>({ rmsDb: -60, peakDb: -60, at: 0 });
  const avgLevelRef = useRef<number>(0);
  const peakHoldRef = useRef<{ value: number; timestamp: number }>({
    value: 0,
    timestamp: 0,
  });
  const dbReadoutRef = useRef<{
    value: number;
    windowPeak: number;
    lastUpdated: number;
  }>({ value: -60, windowPeak: -60, lastUpdated: 0 });

  const [playbackStatus, setPlaybackStatus] = useState<PlaybackStatus>('idle');
  const [playbackError, setPlaybackError] = useState<string>('');
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [volume, setVolume] = useState<number>(0.85);
  const [muted, setMuted] = useState<boolean>(false);
  const [meter, setMeter] = useState<MeterState>(IDLE_METER);

  const [probeInfo, setProbeInfo] = useState<StreamProbeInfo | null>(null);
  const [probing, setProbing] = useState<boolean>(false);

  const ensureAudioContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    try {
      if (!audioCtxRef.current) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return null;
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
      return ctx;
    } catch {
      return null;
    }
  }, []);

  const stopMobileMeterStream = useCallback(() => {
    if (mobileMeterAbortRef.current) {
      mobileMeterAbortRef.current.abort();
      mobileMeterAbortRef.current = null;
    }
    mobileMeterQueueRef.current = [];
    lastMobileSampleRef.current = { rmsDb: -60, peakDb: -60, at: 0 };
  }, []);

  const startMobileMeterStream = useCallback(() => {
    stopMobileMeterStream();
    const controller = new AbortController();
    mobileMeterAbortRef.current = controller;

    void (async () => {
      let decoder: MPEGDecoderType | null = null;
      try {
        const [{ MPEGDecoder }, response] = await Promise.all([
          import('mpg123-decoder'),
          fetch(`${LIVE_STREAM_URL}?_m=${Date.now()}`, {
            method: 'GET',
            cache: 'no-store',
            signal: controller.signal,
          }),
        ]);
        if (controller.signal.aborted || !response.ok || !response.body) return;

        decoder = new MPEGDecoder();
        await decoder.ready;
        if (controller.signal.aborted) return;

        const reader = response.body.getReader();
        let totalDecodedSamples = 0;
        while (!controller.signal.aborted) {
          const { value, done } = await reader.read();
          if (done || !value || controller.signal.aborted) break;

          const decoded = decoder.decode(value);
          if (
            !decoded ||
            decoded.samplesDecoded <= 0 ||
            !decoded.channelData[0]
          ) {
            continue;
          }

          const channel = decoded.channelData[0];
          const sampleRate = decoded.sampleRate || 48000;
          const sliceLen = Math.max(256, Math.round(sampleRate * 0.033));

          for (
            let offset = 0;
            offset < decoded.samplesDecoded;
            offset += sliceLen
          ) {
            const end = Math.min(decoded.samplesDecoded, offset + sliceLen);
            const count = end - offset;
            if (count < 64) continue;

            let sumSq = 0;
            let peak = 0;
            for (let i = offset; i < end; i++) {
              const s = channel[i];
              const abs = Math.abs(s);
              if (abs > peak) peak = abs;
              sumSq += s * s;
            }

            const rms = Math.sqrt(sumSq / count);
            const rmsDb =
              rms > 0.0005
                ? Math.max(-60, Math.min(0, 20 * Math.log10(rms)))
                : -60;
            const peakDb =
              peak > 0.0008
                ? Math.max(-60, Math.min(0, 20 * Math.log10(peak)))
                : -60;

            mobileMeterQueueRef.current.push({
              timeSec: (totalDecodedSamples + offset) / sampleRate,
              rmsDb,
              peakDb,
            });
          }

          totalDecodedSamples += decoded.samplesDecoded;

          // Keep up to ~20s so Icecast's ~8.2s burst-on-connect buffer is preserved
          // and stays aligned with Safari's <audio> playback position.
          if (mobileMeterQueueRef.current.length > 600) {
            mobileMeterQueueRef.current.splice(
              0,
              mobileMeterQueueRef.current.length - 450
            );
          }
        }
      } catch {
        // Stream aborted or offline; meter stays clean
      } finally {
        decoder?.free();
      }
    })();
  }, [stopMobileMeterStream]);

  const ensureAudioAnalyser = useCallback(() => {
    const el = audioRef.current;
    if (!el || typeof window === 'undefined') return;

    // On iOS/iPadOS, MediaElementAudioSourceNode outputs zeros for streaming <audio>.
    // Keep native <audio> untouched and decode stream MP3 bytes via WASM for metering.
    if (isAppleMobileDevice()) {
      startMobileMeterStream();
      return;
    }

    const ctx = ensureAudioContext();
    if (!ctx) return;

    try {
      if (!analyserRef.current) {
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        analyser.smoothingTimeConstant = 0.72;
        analyserRef.current = analyser;
        sampleBufferRef.current = new Float32Array(
          new ArrayBuffer(analyser.fftSize * 4)
        );
        byteFallbackBufferRef.current = new Uint8Array(
          new ArrayBuffer(analyser.fftSize)
        );
      }

      if (!sourceNodeRef.current) {
        const source = ctx.createMediaElementSource(el);
        source.connect(analyserRef.current);
        analyserRef.current.connect(ctx.destination);
        sourceNodeRef.current = source;
      }
    } catch {
      // Allow fallback audio playback even if Web Audio API is restricted
    }
  }, [ensureAudioContext, startMobileMeterStream]);

  const checkStreamStatus = useCallback(async () => {
    setProbing(true);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 6000);
    try {
      const response = await fetch(`${LIVE_STREAM_URL}?_probe=${Date.now()}`, {
        method: 'GET',
        cache: 'no-store',
        signal: controller.signal,
      });
      const contentType = (response.headers.get('content-type') || '')
        .split(';')[0]
        .trim()
        .toLowerCase();
      const rawStationName = (response.headers.get('icy-name') || '').trim();
      const stationName =
        rawStationName.toLowerCase() === 'no name' ? '' : rawStationName;
      const bitrate = (response.headers.get('icy-br') || '')
        .split(',')[0]
        .trim();

      if (
        response.ok &&
        (contentType.startsWith('audio/') || contentType === 'application/ogg')
      ) {
        setProbeInfo({
          online: true,
          contentType,
          stationName,
          bitrate,
        });
      } else {
        setProbeInfo({
          online: false,
          error: 'Repeater audio feed is currently offline.',
        });
      }

      void response.body?.cancel().catch(() => {});
      controller.abort();
    } catch {
      setProbeInfo({
        online: false,
        error: 'Repeater audio feed is currently offline.',
      });
    } finally {
      window.clearTimeout(timeoutId);
      setProbing(false);
    }
  }, []);

  useEffect(() => {
    void checkStreamStatus();
  }, [checkStreamStatus]);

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
    if (playbackStatus !== 'live') {
      avgLevelRef.current = 0;
      peakHoldRef.current = { value: 0, timestamp: 0 };
      dbReadoutRef.current = { value: -60, windowPeak: -60, lastUpdated: 0 };
      setMeter(IDLE_METER);
      return;
    }

    let rafId = 0;
    let lastDraw = 0;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const frameInterval = reducedMotion ? 160 : 33;

    const updateMeter = (rmsDb: number, peakDb: number, now: number) => {
      const rawAvgLevel = Math.max(
        0,
        Math.min(1, (rmsDb - MIN_DB) / Math.abs(MIN_DB))
      );
      const rawPeakLevel = Math.max(
        0,
        Math.min(1, (peakDb - MIN_DB) / Math.abs(MIN_DB))
      );

      // Smooth VU needle integration + fast-attack, smooth-decay peak component
      avgLevelRef.current = avgLevelRef.current * 0.68 + rawAvgLevel * 0.32;

      if (rawPeakLevel >= peakHoldRef.current.value) {
        peakHoldRef.current = { value: rawPeakLevel, timestamp: now };
      } else if (now - peakHoldRef.current.timestamp > 320) {
        peakHoldRef.current = {
          value: Math.max(rawPeakLevel, peakHoldRef.current.value - 0.045),
          timestamp: peakHoldRef.current.timestamp,
        };
      }

      // Update the numeric dB readout once per second using the peak seen in that second
      const readout = dbReadoutRef.current;
      readout.windowPeak = Math.max(readout.windowPeak, peakDb);
      if (readout.lastUpdated === 0 || now - readout.lastUpdated >= 1000) {
        readout.value = readout.windowPeak;
        readout.windowPeak = peakDb;
        readout.lastUpdated = now;
      }

      setMeter({
        avgLevel: avgLevelRef.current,
        peakLevel: peakHoldRef.current.value,
        db: readout.value,
      });
    };

    const appleMobile = isAppleMobileDevice();

    const sampleAudio = (now: number) => {
      rafId = window.requestAnimationFrame(sampleAudio);
      if (now - lastDraw < frameInterval) return;
      lastDraw = now;

      if (muted || volume === 0) {
        avgLevelRef.current = 0;
        peakHoldRef.current = { value: 0, timestamp: now };
        dbReadoutRef.current = { value: -60, windowPeak: -60, lastUpdated: 0 };
        setMeter(IDLE_METER);
        return;
      }

      if (appleMobile) {
        const queue = mobileMeterQueueRef.current;
        const el = audioRef.current;
        let nextSample: MeterSample | undefined;

        if (el && Number.isFinite(el.currentTime) && el.currentTime > 0.05) {
          const playbackTime = el.currentTime + MOBILE_METER_LEAD_SEC;
          while (queue.length > 0 && queue[0].timeSec <= playbackTime) {
            nextSample = queue.shift();
          }
        } else {
          nextSample = queue.shift();
        }

        if (nextSample) {
          lastMobileSampleRef.current = {
            rmsDb: nextSample.rmsDb,
            peakDb: nextSample.peakDb,
            at: now,
          };
          updateMeter(nextSample.rmsDb, nextSample.peakDb, now);
        } else if (now - lastMobileSampleRef.current.at < 180) {
          updateMeter(
            lastMobileSampleRef.current.rmsDb,
            lastMobileSampleRef.current.peakDb,
            now
          );
        } else {
          updateMeter(-60, -60, now);
        }
        return;
      }

      const analyser = analyserRef.current;
      const floatBuffer = sampleBufferRef.current;
      const byteBuffer = byteFallbackBufferRef.current;
      if (!analyser || (!floatBuffer && !byteBuffer)) {
        avgLevelRef.current = 0;
        peakHoldRef.current = { value: 0, timestamp: now };
        setMeter(IDLE_METER);
        return;
      }

      let sumSquares = 0;
      let samplePeak = 0;
      let sampleCount = 0;

      if (
        floatBuffer &&
        typeof analyser.getFloatTimeDomainData === 'function'
      ) {
        analyser.getFloatTimeDomainData(floatBuffer);
        sampleCount = floatBuffer.length;
        for (let i = 0; i < sampleCount; i++) {
          const normalized = floatBuffer[i];
          const abs = Math.abs(normalized);
          if (abs > samplePeak) samplePeak = abs;
          sumSquares += normalized * normalized;
        }
      } else if (byteBuffer) {
        analyser.getByteTimeDomainData(byteBuffer);
        sampleCount = byteBuffer.length;
        for (let i = 0; i < sampleCount; i++) {
          const normalized = (byteBuffer[i] - 128) / 128;
          const abs = Math.abs(normalized);
          if (abs > samplePeak) samplePeak = abs;
          sumSquares += normalized * normalized;
        }
      }

      const rms = sampleCount > 0 ? Math.sqrt(sumSquares / sampleCount) : 0;
      const rmsDb =
        rms > 0.0005
          ? Math.max(-60, Math.min(0, 20 * Math.log10(rms)))
          : -60;
      const peakDb =
        samplePeak > 0.0008
          ? Math.max(-60, Math.min(0, 20 * Math.log10(samplePeak)))
          : -60;

      updateMeter(rmsDb, peakDb, now);
    };

    rafId = window.requestAnimationFrame(sampleAudio);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [playbackStatus, muted, volume]);

  useEffect(() => {
    return () => {
      stopMobileMeterStream();
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [stopMobileMeterStream]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = muted ? 0 : volume;
      audioRef.current.muted = muted;
    }
  }, [volume, muted]);

  const stopPlayback = useCallback(() => {
    stopMobileMeterStream();
    const el = audioRef.current;
    if (el) {
      el.pause();
      el.removeAttribute('src');
      el.load();
    }
    avgLevelRef.current = 0;
    peakHoldRef.current = { value: 0, timestamp: 0 };
    setMeter(IDLE_METER);
    setPlaybackStatus('idle');
    setElapsedSeconds(0);
  }, [stopMobileMeterStream]);

  const startPlayback = useCallback(async () => {
    setPlaybackError('');
    const el = audioRef.current;
    if (!el) return;

    ensureAudioAnalyser();
    setPlaybackStatus('connecting');
    setElapsedSeconds(0);
    el.src = `${LIVE_STREAM_URL}?_t=${Date.now()}`;
    el.volume = muted ? 0 : volume;
    el.muted = muted;

    try {
      await el.play();
    } catch {
      setPlaybackStatus('error');
      setPlaybackError(
        'Unable to play stream. The repeater feed may be temporarily offline.'
      );
      void checkStreamStatus();
    }
  }, [muted, volume, checkStreamStatus, ensureAudioAnalyser]);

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
    if (probeInfo && !probeInfo.online) return 'Feed Offline';
    return 'Ready';
  })();

  const displayTitle =
    probeInfo?.stationName &&
    probeInfo.stationName.trim().toLowerCase() !== 'no name'
      ? probeInfo.stationName
      : DEFAULT_FEED_LABEL;

  const isStreamActive =
    playbackStatus === 'live' || playbackStatus === 'connecting';
  const vuLevel =
    muted || volume === 0 || playbackStatus !== 'live'
      ? 0
      : Math.max(0, Math.min(1, meter.avgLevel * 0.85 + meter.peakLevel * 0.15));
  const needleAngle = VU_MIN_DEG + vuLevel * (VU_MAX_DEG - VU_MIN_DEG);

  const rawAdjustedDb =
    meter.db <= -59
      ? -60
      : Math.min(0, Math.round(meter.db + DB_READOUT_OFFSET));
  const adjustedReadoutDb = rawAdjustedDb === 0 ? 0 : rawAdjustedDb;

  const meterReadout = (() => {
    if (playbackStatus === 'connecting') return '--- dB';
    if (muted || volume === 0) return 'MUTED';
    if (meter.db <= -59) return '-∞ dB';
    return `${adjustedReadoutDb} dB`;
  })();

  return (
    <section
      id="live-audio"
      className="mx-auto max-w-[1200px] px-6 pt-2 pb-14"
    >
      <audio
        ref={audioRef}
        crossOrigin="anonymous"
        preload="none"
        onPlaying={() => {
          if (audioCtxRef.current?.state === 'suspended') {
            void audioCtxRef.current.resume().catch(() => {});
          }
          setPlaybackStatus('live');
          setPlaybackError('');
        }}
        onWaiting={() => {
          setPlaybackStatus((prev) => (prev === 'idle' ? 'idle' : 'connecting'));
        }}
        onEnded={() => {
          stopMobileMeterStream();
          setPlaybackStatus('idle');
          setElapsedSeconds(0);
          setMeter(IDLE_METER);
        }}
        onError={() => {
          stopMobileMeterStream();
          setPlaybackStatus('error');
          setMeter(IDLE_METER);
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

            {isStreamActive && (
              <div className="inline-flex items-center gap-2.5 shrink-0 self-start sm:self-center">
                <div
                  role="meter"
                  aria-label="Analog VU audio level meter"
                  aria-valuemin={-60}
                  aria-valuemax={0}
                  aria-valuenow={adjustedReadoutDb}
                  aria-valuetext={meterReadout}
                  className="relative overflow-hidden rounded-md border-2 border-slate-800 bg-slate-950 p-[2px] shadow-inner"
                >
                  <svg
                    viewBox="0 18 180 82"
                    className="block h-[56px] w-[122px] sm:h-[60px] sm:w-[132px] rounded-[3px]"
                    aria-hidden="true"
                  >
                    <defs>
                      <radialGradient id="vuFaceGlow" cx="50%" cy="82%" r="76%">
                        <stop offset="0%" stopColor="#fef9c3" />
                        <stop offset="55%" stopColor="#fde68a" />
                        <stop offset="100%" stopColor="#c9a85d" />
                      </radialGradient>
                      <linearGradient id="vuGlassSheen" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.32" />
                        <stop offset="40%" stopColor="#ffffff" stopOpacity="0.06" />
                        <stop offset="100%" stopColor="#000000" stopOpacity="0.08" />
                      </linearGradient>
                    </defs>

                    <rect x="0" y="18" width="180" height="82" fill="url(#vuFaceGlow)" />

                    {/* Black scale arc (-20 to 0 VU) */}
                    <path
                      d={vuArcPath(VU_MIN_DEG, VU_ZERO_DEG, VU_ARC_R)}
                      fill="none"
                      stroke="#1e293b"
                      strokeWidth="1.8"
                    />
                    {/* Red over-modulation arc (0 to +3 VU) */}
                    <path
                      d={vuArcPath(VU_ZERO_DEG, VU_MAX_DEG, VU_ARC_R)}
                      fill="none"
                      stroke="#b91c1c"
                      strokeWidth="3.2"
                    />

                    {/* Lower thin reference arc */}
                    <path
                      d={vuArcPath(VU_MIN_DEG, VU_MAX_DEG, VU_ARC_R - 7)}
                      fill="none"
                      stroke="#475569"
                      strokeWidth="0.7"
                      strokeOpacity="0.55"
                    />

                    {/* Tick marks & vintage numerals */}
                    {VU_TICKS.map((tick) => {
                      const inner = vuPoint(tick.deg, tick.major ? VU_ARC_R - 8 : VU_ARC_R - 5);
                      const outer = vuPoint(tick.deg, tick.major ? VU_ARC_R + 1.5 : VU_ARC_R + 0.5);
                      const labelPos = vuPoint(tick.deg, VU_ARC_R - 17);
                      return (
                        <g key={tick.deg}>
                          <line
                            x1={inner.x}
                            y1={inner.y}
                            x2={outer.x}
                            y2={outer.y}
                            stroke={tick.red ? '#b91c1c' : '#1e293b'}
                            strokeWidth={tick.major ? '1.6' : '1'}
                          />
                          {tick.label && (
                            <text
                              x={labelPos.x}
                              y={labelPos.y + 2.5}
                              textAnchor="middle"
                              fontSize={tick.label === '0' || tick.label === '+3' || tick.label === '-20' ? '8.5' : '7.5'}
                              fontWeight={tick.major ? '700' : '600'}
                              fill={tick.red ? '#991b1b' : '#1e293b'}
                              className="font-mono"
                            >
                              {tick.label}
                            </text>
                          )}
                        </g>
                      );
                    })}

                    {/* Printed station badge */}
                    <text
                      x={VU_CX}
                      y={79}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      letterSpacing="1.2"
                      fill="#1e293b"
                      className="font-serif"
                    >
                      VA3RCI
                    </text>

                    {/* Soft cast shadow under needle */}
                    <g transform={`rotate(${needleAngle.toFixed(2)} ${VU_CX} ${VU_CY})`}>
                      <line
                        x1={VU_CX + 1.8}
                        y1={VU_CY + 1}
                        x2={VU_CX + 1.8}
                        y2={VU_CY - VU_ARC_R - 4}
                        stroke="#78350f"
                        strokeOpacity="0.22"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                      />
                      {/* Classic slender needle */}
                      <line
                        x1={VU_CX}
                        y1={VU_CY}
                        x2={VU_CX}
                        y2={VU_CY - VU_ARC_R - 4}
                        stroke="#111827"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                      />
                    </g>

                    {/* Bottom bezel pivot cap */}
                    <circle cx={VU_CX} cy={104} r="15" fill="#0f172a" />
                    <circle cx={VU_CX} cy={104} r="11" fill="#1e293b" />

                    {/* Glass reflection sheen */}
                    <rect x="0" y="18" width="180" height="82" fill="url(#vuGlassSheen)" />
                  </svg>
                </div>

                <span className="min-w-[3.5rem] font-mono text-xs font-medium text-slate-700 tabular-nums">
                  {meterReadout}
                </span>
              </div>
            )}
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
              disabled={probing}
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

        {(playbackError || (probeInfo && !probeInfo.online && probeInfo.error)) && (
          <p className="mt-4 text-xs text-red-700">
            {playbackError || probeInfo?.error}
          </p>
        )}
      </div>
    </section>
  );
};
