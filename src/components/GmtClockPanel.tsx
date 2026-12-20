import React, { useEffect, useState } from 'react';
import { Check, Copy, Thermometer } from 'lucide-react';

const TORONTO_WEATHER_API =
  'https://api.weather.gc.ca/collections/citypageweather-realtime/items/on-143?f=json';
const TORONTO_WEATHER_PAGE =
  'https://weather.gc.ca/en/location/index.html?coords=43.655,-79.383';

export const GmtClockPanel: React.FC = () => {
  const [now, setNow] = useState<Date>(() => new Date());
  const [use24Hour, setUse24Hour] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);
  const [tempC, setTempC] = useState<number | null>(null);
  const [stationName, setStationName] = useState<string>('Environment Canada');

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 250);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    let activeController: AbortController | null = null;

    const fetchTorontoTemp = async () => {
      activeController?.abort();
      const controller = new AbortController();
      activeController = controller;
      try {
        const res = await fetch(TORONTO_WEATHER_API, {
          cache: 'no-store',
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as {
          properties?: {
            currentConditions?: {
              station?: { value?: { en?: string } };
              temperature?: { value?: { en?: number } };
            };
          };
        };
        const current = data?.properties?.currentConditions;
        const value = current?.temperature?.value?.en;
        if (typeof value === 'number' && Number.isFinite(value)) {
          setTempC(value);
        }
        const obsStation = current?.station?.value?.en;
        if (typeof obsStation === 'string' && obsStation.trim()) {
          setStationName(`${obsStation.trim()} · Environment Canada`);
        }
      } catch {
        // Keep last valid reading or placeholder if offline/aborted
      }
    };

    void fetchTorontoTemp();
    const refreshId = window.setInterval(() => {
      void fetchTorontoTemp();
    }, 10 * 60 * 1000);

    return () => {
      window.clearInterval(refreshId);
      activeController?.abort();
    };
  }, []);

  const formatTime = (timeZone: string) => {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: !use24Hour,
    }).format(now);
  };

  const formatDate = (timeZone: string) => {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone,
      month: 'short',
      day: 'numeric',
    }).format(now);
  };

  const gmtTime = formatTime('UTC');
  const gmtDate = formatDate('UTC');
  const estTime = formatTime('Etc/GMT+5');
  const estDate = formatDate('Etc/GMT+5');
  const tempDisplay = tempC !== null ? `${tempC.toFixed(1)} °C` : '-- °C';

  const handleCopyUtc = async () => {
    const isoDate = now.toISOString().slice(0, 10);
    const utcH = String(now.getUTCHours()).padStart(2, '0');
    const utcM = String(now.getUTCMinutes()).padStart(2, '0');
    const formatted = `${isoDate} ${utcH}:${utcM} GMT`;
    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="clock"
      aria-label="Live GMT and EST Station Clock"
      className="rounded-xl border border-white/20 bg-[#0F172A]/85 px-3.5 py-2.5 text-slate-50 shadow-md backdrop-blur-sm"
    >
      <div className="flex items-center justify-between gap-3 border-b border-slate-700/80 pb-1.5">
        <span className="text-[11px] font-medium text-slate-300 whitespace-nowrap">
          Station Time
        </span>

        <div className="flex items-center gap-1.5">
          <div
            role="group"
            aria-label="Clock format"
            className="flex items-center gap-0.5 rounded bg-slate-800 p-0.5"
          >
            <button
              type="button"
              onClick={() => setUse24Hour(true)}
              className={`whitespace-nowrap shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium transition-colors duration-150 cursor-pointer ${
                use24Hour ? 'bg-red-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              24h
            </button>
            <button
              type="button"
              onClick={() => setUse24Hour(false)}
              className={`whitespace-nowrap shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium transition-colors duration-150 cursor-pointer ${
                !use24Hour ? 'bg-red-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              12h
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopyUtc}
            title="Copy GMT timestamp"
            aria-label="Copy GMT timestamp"
            className="inline-flex items-center justify-center rounded border border-slate-700 bg-slate-800 p-1 text-slate-300 transition-colors duration-150 hover:bg-slate-700 hover:text-white cursor-pointer"
          >
            {copied ? (
              <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
            ) : (
              <Copy className="h-3 w-3" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <div className="mt-2 space-y-1.5">
        <div className="flex items-baseline justify-between gap-4">
          <div className="flex items-baseline gap-2">
            <span className="w-7 font-mono text-[11px] font-semibold text-red-400">GMT</span>
            <time
              dateTime={now.toISOString()}
              className="font-mono text-sm font-semibold tracking-tight text-white tabular-nums whitespace-nowrap"
            >
              {gmtTime}
            </time>
          </div>
          <span className="text-[11px] text-slate-400 whitespace-nowrap">{gmtDate}</span>
        </div>

        <div className="flex items-baseline justify-between gap-4 border-t border-slate-800/90 pt-1.5">
          <div className="flex items-baseline gap-2">
            <span className="w-7 font-mono text-[11px] font-semibold text-sky-400">EST</span>
            <time
              dateTime={now.toISOString()}
              className="font-mono text-sm font-semibold tracking-tight text-slate-100 tabular-nums whitespace-nowrap"
            >
              {estTime}
            </time>
          </div>
          <span className="text-[11px] text-slate-400 whitespace-nowrap">{estDate}</span>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-slate-800/90 pt-1.5" title={stationName}>
          <a
            href={TORONTO_WEATHER_PAGE}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap"
          >
            <Thermometer className="h-3 w-3 shrink-0 text-amber-300" aria-hidden="true" />
            <span>Toronto</span>
          </a>
          <span className="font-mono text-sm font-semibold tracking-tight text-white tabular-nums whitespace-nowrap">
            {tempDisplay}
          </span>
        </div>
      </div>
    </section>
  );
};
