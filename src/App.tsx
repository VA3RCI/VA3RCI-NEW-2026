/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowUpRight, Mail, Snowflake } from 'lucide-react';
import { CanadianDirectory } from './components/CanadianDirectory';
import { EchoLinkDirectory } from './components/EchoLinkDirectory';
import { GmtClockPanel } from './components/GmtClockPanel';
import { LiveAudioStream } from './components/LiveAudioStream';
import { PublicServiceAlertsDirectory } from './components/PublicServiceAlertsDirectory';
import { RfTechnicalNotesDirectory } from './components/RfTechnicalNotesDirectory';
import { UsDirectory } from './components/UsDirectory';
import { DEFAULT_STATION_PROFILE } from './types/station';

function CanadianMapleLeaf({ className = 'h-12 w-12' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M50 4L42 20L32 16L36 42L22 31L19 38L6 35L12 49L5 55L29 71L26 79L48 76L48 96H52L52 76L74 79L71 71L95 55L88 49L94 35L81 38L78 31L64 42L68 16L58 20L50 4Z" />
    </svg>
  );
}

const HOLIDAY_GREETING_UNTIL_UTC = Date.UTC(2027, 1, 1, 5, 0, 0); // Feb 1, 2027 00:00 EST

export default function App() {
  const station = DEFAULT_STATION_PROFILE;
  const showHolidayGreeting = Date.now() < HOLIDAY_GREETING_UNTIL_UTC;

  return (
    <div id="top" className="min-h-screen bg-[#f6f7f8] text-slate-900">
      <main>
        {/* Hero Banner: Large VA3RCI + Canadian Maple Leaf with GMT & EST Clock to the right */}
        <section className="mx-auto max-w-[1200px] px-6 pt-10 pb-10 sm:pt-12 sm:pb-12">
          <div className="relative overflow-hidden rounded-2xl border border-blue-400/35 bg-gradient-to-br from-blue-950/90 via-blue-800/80 to-sky-600/75 p-7 sm:p-10 text-white backdrop-blur-md shadow-xl shadow-blue-950/15">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-sky-300/20 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -left-12 h-64 w-64 rounded-full bg-blue-500/25 blur-2xl"
            />

            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
              <div className="flex items-center gap-4 sm:gap-5 min-w-0">
                <div className="flex h-14 w-14 sm:h-18 sm:w-18 shrink-0 items-center justify-center rounded-2xl border border-white/40 bg-white/90 shadow-sm">
                  <CanadianMapleLeaf className="h-9 w-9 sm:h-12 sm:w-12 text-red-600" />
                </div>
                <h1 className="font-display text-5xl sm:text-7xl lg:text-[5.75rem] leading-none font-bold tracking-tight text-white">
                  {station.callSign}
                  <span className="ml-1 text-lg sm:text-2xl lg:text-3xl font-semibold tracking-normal text-blue-100">
                    .org
                  </span>
                </h1>
              </div>

              <div className="shrink-0 self-start sm:self-center">
                <GmtClockPanel />
              </div>
            </div>

            <div className="relative z-10 mt-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="text-left">
                <p className="font-display text-sm sm:text-base font-bold tracking-wide text-white">
                  VA3RCI TORONTO 70cm REPEATER
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs sm:text-sm font-medium text-blue-100 tabular-nums">
                  <span>444.800 DOWNLINK</span>
                  <span aria-hidden="true" className="text-blue-300/60">·</span>
                  <span>449.800 UPLINK</span>
                  <span aria-hidden="true" className="text-blue-300/60">·</span>
                  <span>TONE-100</span>
                </div>
                {showHolidayGreeting && (
                  <p className="mt-2.5 inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-amber-100">
                    <Snowflake className="h-3.5 w-3.5 shrink-0 text-amber-200" aria-hidden="true" />
                    <span>Happy Holidays &amp; Season&rsquo;s Greetings — 73s from VA3RCI</span>
                  </p>
                )}
              </div>

              <div className="sm:text-right shrink-0">
                <p className="text-[11px] font-medium text-blue-100">
                  Email Contact
                </p>
                <a
                  href={`mailto:${station.email}`}
                  className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-white hover:text-blue-100 hover:underline underline-offset-4"
                >
                  <Mail className="h-3.5 w-3.5 text-blue-200" aria-hidden="true" />
                  <span>{station.email}</span>
                </a>
                <div className="mt-2">
                  <a
                    href="/COVERAGE%205.jpeg?v=3"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-white hover:text-blue-100 hover:underline underline-offset-4"
                  >
                    <span>VA3RCI Coverage</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-blue-200" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-7 pt-5 border-t border-white/20 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <a
                  href="#live-audio"
                  className="whitespace-nowrap shrink-0 py-1 text-sm font-medium text-blue-100 hover:text-white hover:underline underline-offset-4"
                >
                  Live Audio
                </a>
                <a
                  href="#canadian-links"
                  className="whitespace-nowrap shrink-0 py-1 text-sm font-medium text-blue-100 hover:text-white hover:underline underline-offset-4"
                >
                  Canadian Amateur Radio Links
                </a>
                <a
                  href="#us-links"
                  className="whitespace-nowrap shrink-0 py-1 text-sm font-medium text-blue-100 hover:text-white hover:underline underline-offset-4"
                >
                  U.S. Amateur Radio Links
                </a>
                <a
                  href="#echolink-links"
                  className="whitespace-nowrap shrink-0 py-1 text-sm font-medium text-blue-100 hover:text-white hover:underline underline-offset-4"
                >
                  EchoLink
                </a>
                <a
                  href="#public-service-alerts"
                  className="whitespace-nowrap shrink-0 py-1 text-sm font-medium text-blue-100 hover:text-white hover:underline underline-offset-4"
                >
                  Public Service Alerts
                </a>
                <a
                  href="#rf-technical-notes"
                  className="whitespace-nowrap shrink-0 py-1 text-sm font-medium text-blue-100 hover:text-white hover:underline underline-offset-4"
                >
                  RF Technical Notes
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <a
                  href="https://weather.gc.ca/en/location/index.html?coords=43.655,-79.383"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 py-1 text-sm font-medium text-blue-100 hover:text-white hover:underline underline-offset-4"
                >
                  <span>Toronto Weather</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-blue-200" aria-hidden="true" />
                </a>
                <a
                  href="https://www.iaru.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 py-1 text-sm font-medium text-blue-100 hover:text-white hover:underline underline-offset-4"
                >
                  <span>International Amateur Radio (IARU)</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-blue-200" aria-hidden="true" />
                </a>
                <span className="group relative inline-flex shrink-0">
                  <a
                    href="https://meshmap.net/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-describedby="meshmap-disclaimer"
                    className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 py-1 text-sm font-medium text-blue-100 hover:text-white hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded"
                  >
                    <span>Live Global Meshtastic Node Map</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-blue-200" aria-hidden="true" />
                  </a>
                  <span
                    id="meshmap-disclaimer"
                    role="tooltip"
                    className="pointer-events-none invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-opacity duration-150 absolute bottom-full left-0 z-20 mb-2 w-72 max-w-[calc(100vw-4rem)] rounded-lg border border-white/20 bg-slate-900/95 px-3 py-2 text-[11px] leading-relaxed text-slate-100 shadow-lg backdrop-blur-sm"
                  >
                    Map data via MeshMap.net. Shows public MQTT-connected nodes only; positions may be approximate. Meshtastic&reg; is a registered trademark of Meshtastic LLC.
                  </span>
                </span>
              </div>
            </div>
          </div>
        </section>

        <LiveAudioStream />
        <CanadianDirectory />
        <UsDirectory />
        <EchoLinkDirectory />
        <PublicServiceAlertsDirectory />
        <RfTechnicalNotesDirectory />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-6 py-8 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display font-semibold text-slate-900">{station.callSign}</span>
            <span aria-hidden="true">·</span>
            <span>{station.qth}</span>
            <span aria-hidden="true">·</span>
            <a href={`mailto:${station.email}`} className="font-mono hover:text-slate-900">
              {station.email}
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <a href="#clock" className="hover:text-slate-900">
              GMT Clock
            </a>
            <a href="#live-audio" className="hover:text-slate-900">
              Live Audio
            </a>
            <a href="#canadian-links" className="hover:text-slate-900">
              Canadian Amateur Radio Links
            </a>
            <a href="#us-links" className="hover:text-slate-900">
              U.S. Amateur Radio Links
            </a>
            <a href="#echolink-links" className="hover:text-slate-900">
              EchoLink
            </a>
            <a href="#public-service-alerts" className="hover:text-slate-900">
              Public Service Alerts
            </a>
            <a
              href="https://weather.gc.ca/en/location/index.html?coords=43.655,-79.383"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-900"
            >
              Toronto Weather
            </a>
            <a
              href="https://www.iaru.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-900"
            >
              International Amateur Radio (IARU)
            </a>
            <a
              href="#rf-technical-notes"
              className="hover:text-slate-900"
            >
              RF Technical Notes
            </a>
            <a
              href="/COVERAGE%205.jpeg?v=3"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-900"
            >
              VA3RCI Coverage
            </a>
            <a href={`mailto:${station.email}`} className="hover:text-slate-900">
              Contact
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
