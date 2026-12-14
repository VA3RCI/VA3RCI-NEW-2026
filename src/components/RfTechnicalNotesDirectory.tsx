import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { RF_TECHNICAL_NOTES } from '../types/station';

export const RfTechnicalNotesDirectory: React.FC = () => {
  return (
    <section
      id="rf-technical-notes"
      className="mx-auto max-w-[1200px] px-6 py-16 border-t border-slate-200"
    >
      <div className="max-w-2xl">
        <p className="text-xs font-medium tracking-wide text-slate-500">
          Antenna, Feedline &amp; RF Reference
        </p>
        <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
          RF Technical Notes
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Technical reference charts, notes, and engineering documents for amateur radio station setup and RF measurements.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {RF_TECHNICAL_NOTES.map((item) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors duration-150 hover:border-slate-300 hover:bg-slate-50/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
          >
            <div>
              <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                <span className="truncate">{item.categoryLabel}</span>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-red-700"
                  aria-hidden="true"
                />
              </div>
              <h3 className="mt-2.5 font-display text-base font-semibold text-slate-900 group-hover:text-red-700 transition-colors">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {item.description}
              </p>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3 text-xs text-slate-500">
              <span className="shrink-0">{item.organization}</span>
              <span
                className="truncate min-w-0 font-mono text-slate-700"
                title={item.fileLabel}
              >
                {item.fileLabel}
              </span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
};
