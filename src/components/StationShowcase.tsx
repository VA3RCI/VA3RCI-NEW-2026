import React, { useState } from 'react';
import { Radio } from 'lucide-react';
import { CANADIAN_BAND_REFERENCE, StationProfile } from '../types/station';

interface StationShowcaseProps {
  station: StationProfile;
}

export const StationShowcase: React.FC<StationShowcaseProps> = ({ station }) => {
  const [shackImgFailed, setShackImgFailed] = useState(false);
  const [towerImgFailed, setTowerImgFailed] = useState(false);

  return (
    <section id="band-plan" className="mx-auto max-w-[1200px] px-6 py-16 border-t border-slate-200">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs font-medium tracking-wide text-slate-500">
              Station Operating Profile
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              Shack &amp; Canadian Band Reference
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {station.bio}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            <figure className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="aspect-[16/9] w-full bg-slate-900">
                {shackImgFailed ? (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-800 to-slate-950 p-6 text-center text-slate-200">
                    <Radio className="h-7 w-7 text-red-500" aria-hidden="true" />
                    <span className="text-sm font-medium">{station.callSign} Operating Bench</span>
                  </div>
                ) : (
                  <img
                    src="/src/assets/images/hero_radio_shack_1797180871913.jpg"
                    alt={`Amateur radio station operating bench for ${station.callSign}`}
                    referrerPolicy="no-referrer"
                    onError={() => setShackImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
              <figcaption className="px-4 py-3 text-xs text-slate-600">
                HF transceiver bench, CW paddle key, and paper station logbook
              </figcaption>
            </figure>

            <figure className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="aspect-[4/3] w-full bg-slate-900">
                {towerImgFailed ? (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-800 to-slate-950 p-6 text-center text-slate-200">
                    <Radio className="h-7 w-7 text-red-500" aria-hidden="true" />
                    <span className="text-sm font-medium">HF Directional Yagi Tower</span>
                  </div>
                ) : (
                  <img
                    src="/src/assets/images/canadian_yagi_antenna_1797180872540.jpg"
                    alt="Canadian amateur radio lattice tower and HF directional Yagi antenna at twilight"
                    referrerPolicy="no-referrer"
                    onError={() => setTowerImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
              <figcaption className="px-4 py-3 text-xs text-slate-600">
                Directional HF Yagi array · {station.qth} · Grid {station.gridSquare}
              </figcaption>
            </figure>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="border-b border-slate-200 px-6 py-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Canadian Amateur Band Allocations
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Active station bands: {station.bands} · Modes: {station.modes}
              </p>
            </div>
            <a
              href="https://www.rac.ca/operating/band-plans/"
              target="_blank"
              rel="noopener noreferrer"
              className="whitespace-nowrap shrink-0 text-xs font-medium text-red-700 hover:text-red-800 hover:underline underline-offset-4"
            >
              Full RAC Band Plan
            </a>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-3 pl-6 pr-4">Band</th>
                  <th className="py-3 px-4">Frequency Segment</th>
                  <th className="py-3 px-4">Modes</th>
                  <th className="py-3 pl-4 pr-6">Canadian Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {CANADIAN_BAND_REFERENCE.map((row) => (
                  <tr key={row.band} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 pl-6 pr-4 font-mono font-semibold text-slate-900 whitespace-nowrap">
                      {row.band}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-700 whitespace-nowrap tabular-nums">
                      {row.frequencyRange}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                      {row.primaryModes}
                    </td>
                    <td className="py-3.5 pl-4 pr-6 text-xs text-slate-600">
                      {row.canadianNotes}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};
