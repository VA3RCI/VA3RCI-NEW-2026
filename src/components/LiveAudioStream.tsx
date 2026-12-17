import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Play,
  Radio,
  RefreshCw,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';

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

  const [playbackStatus, setPlaybackStatus] = useState<PlaybackStatus>('idle');
  const [playbackError, setPlaybackError] = useState<string>('');
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [volume, setVolume] = useState<number>(0.85);
  const [muted, setMuted] = useState<boolean>(false);

  const [probeInfo, setProbeInfo] = useState<StreamProbeInfo | null>(null);
  const [probing, setProbing] = useState<boolean>(false);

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
    const el = audioRef.current;
    if (!el) return;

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
  }, [muted, volume, checkStreamStatus]);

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
