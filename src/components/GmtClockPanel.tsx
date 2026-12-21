import React, { useEffect, useState } from 'react';
import {
  Check,
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudHail,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Copy,
  Moon,
  Snowflake,
  Sun,
  Thermometer,
  Wind,
} from 'lucide-react';

const ENV_CANADA_TORONTO_CITY_URL =
  'https://api.weather.gc.ca/collections/swob-realtime/items?f=json&limit=1&sortby=-date_tm-value&tc_id-value=XTO';
const ENV_CANADA_CONDITIONS_URL =
  'https://api.weather.gc.ca/collections/citypageweather-realtime/items/on-143?f=json';
const OPEN_METEO_TORONTO_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=43.6532&longitude=-79.3832&current=temperature_2m,weather_code,is_day,wind_speed_10m,wind_direction_10m&timezone=America%2FToronto';
const TORONTO_WEATHER_PAGE =
  'https://weather.gc.ca/en/location/index.html?coords=43.655,-79.383';

type SkyKind =
  | 'sun'
  | 'moon'
  | 'partly-day'
  | 'partly-night'
  | 'cloud'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'mix'
  | 'freezing'
  | 'storm'
  | 'wind';

interface WeatherReading {
  tempC: number;
  sourceLabel: string;
}

interface SkyCondition {
  kind: SkyKind;
  label: string;
  sourceLabel: string;
}

interface WindReading {
  speedKmh: number;
  direction?: string;
  gustKmh?: number;
  sourceLabel: string;
}

interface EnvCanadaConditionsResult {
  sky: SkyCondition | null;
  wind: WindReading | null;
}

interface OpenMeteoResult {
  reading: WeatherReading | null;
  sky: SkyCondition | null;
  wind: WindReading | null;
}

const COMPASS_POINTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

function degreesToCompass(deg: number): string {
  const idx = Math.round(((deg % 360) + 360) % 360 / 45) % 8;
  return COMPASS_POINTS[idx];
}

function formatWind(wind: WindReading): string {
  const speed = Math.round(wind.speedKmh);
  if (speed <= 0) return 'Calm';
  return wind.direction ? `${speed} km/h ${wind.direction}` : `${speed} km/h`;
}

function classifyEcSky(iconCode: number | null, label: string): SkyKind {
  if (iconCode !== null) {
    if (iconCode === 0 || iconCode === 1) return 'sun';
    if (iconCode === 30 || iconCode === 31) return 'moon';
    if (iconCode === 2 || iconCode === 3 || iconCode === 4 || iconCode === 5) return 'partly-day';
    if (iconCode === 32 || iconCode === 33 || iconCode === 34 || iconCode === 35) return 'partly-night';
    if (iconCode === 6 || iconCode === 28) return 'drizzle';
    if (iconCode === 7 || iconCode === 15) return 'mix';
    if (iconCode === 8 || iconCode === 16 || iconCode === 17 || iconCode === 18 || iconCode === 25 || iconCode === 38) return 'snow';
    if (iconCode === 9 || iconCode === 19 || iconCode === 39 || iconCode === 46 || iconCode === 47) return 'storm';
    if (iconCode === 10 || iconCode === 22 || iconCode === 43) return 'cloud';
    if (iconCode === 11 || iconCode === 12 || iconCode === 13 || iconCode === 36 || iconCode === 37) return 'rain';
    if (iconCode === 14 || iconCode === 26 || iconCode === 27) return 'freezing';
    if (iconCode === 20 || iconCode === 21 || iconCode === 23 || iconCode === 24 || iconCode === 44 || iconCode === 45) return 'fog';
    if (iconCode === 40 || iconCode === 41 || iconCode === 42) return 'wind';
  }

  const lower = label.toLowerCase();
  if (/thunder|lightning/.test(lower)) return 'storm';
  if (/freez|ice|sleet|hail/.test(lower)) return 'freezing';
  if (/rain.*snow|snow.*rain|mixed/.test(lower)) return 'mix';
  if (/snow|flurr|blizzard/.test(lower)) return 'snow';
  if (/drizzle/.test(lower)) return 'drizzle';
  if (/rain|shower/.test(lower)) return 'rain';
  if (/fog|mist|haze|smoke/.test(lower)) return 'fog';
  if (/wind|blowing/.test(lower)) return 'wind';
  if (/partly|mostly|variable|increasing|decreasing/.test(lower)) return 'partly-day';
  if (/cloud|overcast/.test(lower)) return 'cloud';
  if (/clear/.test(lower)) return 'moon';
  return 'sun';
}

function mapWmoToSky(code: number, isDay: boolean): { kind: SkyKind; label: string } {
  if (code === 0) return { kind: isDay ? 'sun' : 'moon', label: isDay ? 'Sunny' : 'Clear' };
  if (code === 1) return { kind: isDay ? 'partly-day' : 'partly-night', label: 'Mainly Clear' };
  if (code === 2) return { kind: isDay ? 'partly-day' : 'partly-night', label: 'Partly Cloudy' };
  if (code === 3) return { kind: 'cloud', label: 'Cloudy' };
  if (code === 45 || code === 48) return { kind: 'fog', label: 'Fog' };
  if (code === 51 || code === 53 || code === 55) return { kind: 'drizzle', label: 'Drizzle' };
  if (code === 56 || code === 57) return { kind: 'freezing', label: 'Freezing Drizzle' };
  if (code === 61) return { kind: 'rain', label: 'Light Rain' };
  if (code === 63 || code === 65) return { kind: 'rain', label: 'Rain' };
  if (code === 66 || code === 67) return { kind: 'freezing', label: 'Freezing Rain' };
  if (code === 71 || code === 77) return { kind: 'snow', label: 'Light Snow' };
  if (code === 73 || code === 75) return { kind: 'snow', label: 'Snow' };
  if (code === 80 || code === 81 || code === 82) return { kind: 'rain', label: 'Rain Showers' };
  if (code === 85 || code === 86) return { kind: 'snow', label: 'Snow Showers' };
  if (code === 95 || code === 96 || code === 99) return { kind: 'storm', label: 'Thunderstorm' };
  return { kind: 'cloud', label: 'Cloudy' };
}

function renderSkyIcon(kind: SkyKind): React.ReactElement {
  switch (kind) {
    case 'sun':
      return <Sun className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />;
    case 'moon':
      return <Moon className="h-3.5 w-3.5 shrink-0 text-slate-200" aria-hidden="true" />;
    case 'partly-day':
      return <CloudSun className="h-3.5 w-3.5 shrink-0 text-amber-200" aria-hidden="true" />;
    case 'partly-night':
      return <CloudMoon className="h-3.5 w-3.5 shrink-0 text-slate-300" aria-hidden="true" />;
    case 'cloud':
      return <Cloud className="h-3.5 w-3.5 shrink-0 text-slate-300" aria-hidden="true" />;
    case 'fog':
      return <CloudFog className="h-3.5 w-3.5 shrink-0 text-slate-300" aria-hidden="true" />;
    case 'drizzle':
      return <CloudDrizzle className="h-3.5 w-3.5 shrink-0 text-sky-300" aria-hidden="true" />;
    case 'rain':
      return <CloudRain className="h-3.5 w-3.5 shrink-0 text-sky-400" aria-hidden="true" />;
    case 'mix':
      return <CloudSnow className="h-3.5 w-3.5 shrink-0 text-sky-200" aria-hidden="true" />;
    case 'snow':
      return <Snowflake className="h-3.5 w-3.5 shrink-0 text-sky-100" aria-hidden="true" />;
    case 'freezing':
      return <CloudHail className="h-3.5 w-3.5 shrink-0 text-cyan-200" aria-hidden="true" />;
    case 'storm':
      return <CloudLightning className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />;
    case 'wind':
      return <Wind className="h-3.5 w-3.5 shrink-0 text-slate-200" aria-hidden="true" />;
  }
}

async function fetchJsonWithTimeout(
  url: string,
  timeoutMs: number,
  parentSignal: AbortSignal
): Promise<unknown> {
  const controller = new AbortController();
  const onParentAbort = () => controller.abort();
  parentSignal.addEventListener('abort', onParentAbort, { once: true });
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    // Plain GET with no cache option or custom headers to avoid CORS preflight failures
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    window.clearTimeout(timer);
    parentSignal.removeEventListener('abort', onParentAbort);
  }
}

async function fetchEnvCanadaTorontoCity(
  signal: AbortSignal
): Promise<WeatherReading | null> {
  try {
    const data = (await fetchJsonWithTimeout(
      ENV_CANADA_TORONTO_CITY_URL,
      12000,
      signal
    )) as {
      features?: Array<{
        properties?: {
          air_temp?: number | string;
          ['stn_nam-value']?: string;
        };
      }>;
    };
    const props = data?.features?.[0]?.properties;
    const rawTemp = props?.air_temp;
    const tempC = typeof rawTemp === 'number' ? rawTemp : Number(rawTemp);
    if (Number.isFinite(tempC)) {
      const station = props?.['stn_nam-value']?.trim() || 'TORONTO CITY';
      return {
        tempC,
        sourceLabel: `${station} · Environment Canada`,
      };
    }
  } catch {
    // Fall back silently
  }
  return null;
}

async function fetchEnvCanadaConditions(
  signal: AbortSignal
): Promise<EnvCanadaConditionsResult> {
  try {
    const data = (await fetchJsonWithTimeout(
      ENV_CANADA_CONDITIONS_URL,
      10000,
      signal
    )) as {
      properties?: {
        currentConditions?: {
          condition?: { en?: string };
          iconCode?: { value?: number | string };
          station?: { value?: { en?: string } };
          wind?: {
            speed?: { value?: { en?: number | string } };
            gust?: { value?: { en?: number | string } };
            direction?: { value?: { en?: string } };
          };
        };
      };
    };
    const current = data?.properties?.currentConditions;
    const station = current?.station?.value?.en?.trim() || 'Environment Canada';

    let sky: SkyCondition | null = null;
    const label = current?.condition?.en?.trim();
    if (label) {
      const rawIcon = current?.iconCode?.value;
      const parsedIcon = typeof rawIcon === 'number' ? rawIcon : Number(rawIcon);
      const iconCode = Number.isFinite(parsedIcon) ? parsedIcon : null;
      sky = {
        kind: classifyEcSky(iconCode, label),
        label,
        sourceLabel: `${label} · ${station}`,
      };
    }

    let wind: WindReading | null = null;
    const rawSpeed = current?.wind?.speed?.value?.en;
    const speedKmh = typeof rawSpeed === 'number' ? rawSpeed : Number(rawSpeed);
    if (Number.isFinite(speedKmh)) {
      const direction = current?.wind?.direction?.value?.en?.trim() || undefined;
      const rawGust = current?.wind?.gust?.value?.en;
      const parsedGust = typeof rawGust === 'number' ? rawGust : Number(rawGust);
      const gustKmh = Number.isFinite(parsedGust) && parsedGust > 0 ? parsedGust : undefined;
      const gustText = gustKmh ? ` (gusts ${Math.round(gustKmh)} km/h)` : '';
      const baseText = speedKmh <= 0 ? 'Calm' : `${Math.round(speedKmh)} km/h${direction ? ` ${direction}` : ''}`;
      wind = {
        speedKmh,
        direction,
        gustKmh,
        sourceLabel: `Wind ${baseText}${gustText} · ${station}`,
      };
    }

    return { sky, wind };
  } catch {
    // Fall back silently
  }
  return { sky: null, wind: null };
}

async function fetchDowntownFallback(
  signal: AbortSignal
): Promise<OpenMeteoResult> {
  try {
    // Cache-bust Open-Meteo (accepts extra query params) so iOS Safari never reuses stale reads
    const bucket = Math.floor(Date.now() / (5 * 60 * 1000));
    const data = (await fetchJsonWithTimeout(
      `${OPEN_METEO_TORONTO_URL}&_t=${bucket}`,
      4000,
      signal
    )) as {
      current?: {
        temperature_2m?: number | string;
        weather_code?: number | string;
        is_day?: number | string;
        wind_speed_10m?: number | string;
        wind_direction_10m?: number | string;
      };
    };
    const rawTemp = data?.current?.temperature_2m;
    const tempC = typeof rawTemp === 'number' ? rawTemp : Number(rawTemp);
    const reading: WeatherReading | null = Number.isFinite(tempC)
      ? { tempC, sourceLabel: 'Toronto (Downtown) · Open-Meteo' }
      : null;

    const rawCode = data?.current?.weather_code;
    const wmoCode = typeof rawCode === 'number' ? rawCode : Number(rawCode);
    const isDay = Number(data?.current?.is_day ?? 1) === 1;
    let sky: SkyCondition | null = null;
    if (Number.isFinite(wmoCode)) {
      const mapped = mapWmoToSky(wmoCode, isDay);
      sky = {
        kind: mapped.kind,
        label: mapped.label,
        sourceLabel: `${mapped.label} · Open-Meteo`,
      };
    }

    let wind: WindReading | null = null;
    const rawWind = data?.current?.wind_speed_10m;
    const speedKmh = typeof rawWind === 'number' ? rawWind : Number(rawWind);
    if (Number.isFinite(speedKmh)) {
      const rawDir = data?.current?.wind_direction_10m;
      const dirDeg = typeof rawDir === 'number' ? rawDir : Number(rawDir);
      const direction = Number.isFinite(dirDeg) ? degreesToCompass(dirDeg) : undefined;
      const baseText = speedKmh <= 0 ? 'Calm' : `${Math.round(speedKmh)} km/h${direction ? ` ${direction}` : ''}`;
      wind = {
        speedKmh,
        direction,
        sourceLabel: `Wind ${baseText} · Open-Meteo`,
      };
    }

    return { reading, sky, wind };
  } catch {
    // Fallback unavailable
  }

  return { reading: null, sky: null, wind: null };
}

export const GmtClockPanel: React.FC = () => {
  const [now, setNow] = useState<Date>(() => new Date());
  const [use24Hour, setUse24Hour] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);
  const [tempC, setTempC] = useState<number | null>(null);
  const [stationName, setStationName] = useState<string>('Toronto Weather');
  const [skyCondition, setSkyCondition] = useState<SkyCondition | null>(null);
  const [windReading, setWindReading] = useState<WindReading | null>(null);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 250);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    let activeController: AbortController | null = null;
    let lastFetchAt = 0;

    const refreshWeather = async (force = false) => {
      const nowMs = Date.now();
      if (!force && nowMs - lastFetchAt < 60 * 1000) return;
      lastFetchAt = nowMs;

      activeController?.abort();
      const controller = new AbortController();
      activeController = controller;
      let gotOfficialReading = false;
      let gotOfficialSky = false;
      let gotOfficialWind = false;

      // Show downtown Toronto right away from 15-min Open-Meteo feed while waiting
      // on Environment Canada's live TORONTO CITY (XTO) thermometer and conditions.
      const fallbackPromise = fetchDowntownFallback(controller.signal).then(
        ({ reading, sky, wind }) => {
          if (reading && !gotOfficialReading && !controller.signal.aborted) {
            setTempC(reading.tempC);
            setStationName(reading.sourceLabel);
          }
          if (sky && !gotOfficialSky && !controller.signal.aborted) {
            setSkyCondition(sky);
          }
          if (wind && !gotOfficialWind && !controller.signal.aborted) {
            setWindReading(wind);
          }
        }
      );

      const conditionsPromise = fetchEnvCanadaConditions(controller.signal).then(
        ({ sky, wind }) => {
          if (sky && !controller.signal.aborted) {
            gotOfficialSky = true;
            setSkyCondition(sky);
          }
          if (wind && !controller.signal.aborted) {
            gotOfficialWind = true;
            setWindReading(wind);
          }
        }
      );

      const officialReading = await fetchEnvCanadaTorontoCity(controller.signal);
      if (officialReading && !controller.signal.aborted) {
        gotOfficialReading = true;
        setTempC(officialReading.tempC);
        setStationName(officialReading.sourceLabel);
      }

      await Promise.all([fallbackPromise, conditionsPromise]);
    };

    const handleResume = () => {
      if (document.visibilityState === 'visible') {
        void refreshWeather(false);
      }
    };

    const handlePageShow = () => {
      void refreshWeather(false);
    };

    void refreshWeather(true);
    const refreshId = window.setInterval(() => {
      void refreshWeather(true);
    }, 10 * 60 * 1000);
    document.addEventListener('visibilitychange', handleResume);
    window.addEventListener('pageshow', handlePageShow);

    return () => {
      window.clearInterval(refreshId);
      document.removeEventListener('visibilitychange', handleResume);
      window.removeEventListener('pageshow', handlePageShow);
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

        {(windReading || skyCondition) && (
          <div className="flex items-center justify-between gap-3 border-t border-slate-800/90 pt-1.5">
            {windReading ? (
              <span
                title={windReading.sourceLabel}
                className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-slate-200 tabular-nums whitespace-nowrap"
              >
                <Wind className="h-3 w-3 shrink-0 text-sky-300" aria-hidden="true" />
                <span>{formatWind(windReading)}</span>
              </span>
            ) : (
              <span />
            )}
            {skyCondition && (
              <a
                href={TORONTO_WEATHER_PAGE}
                target="_blank"
                rel="noopener noreferrer"
                title={skyCondition.sourceLabel}
                className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-100 hover:text-white transition-colors whitespace-nowrap"
              >
                {renderSkyIcon(skyCondition.kind)}
                <span>{skyCondition.label}</span>
              </a>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
