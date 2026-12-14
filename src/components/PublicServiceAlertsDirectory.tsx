import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  PUBLIC_SERVICE_ALERT_LINKS,
  PublicServiceAlertCategory,
} from '../types/station';

const FILTER_TABS: { id: Exclude<PublicServiceAlertCategory, 'all'>; label: string }[] = [
  { id: 'psa-site', label: 'Portal & Notices' },
  { id: 'weather', label: 'Weather Alerts' },
  { id: 'emergency', label: 'Emergency Bulletins' },
];

export const PublicServiceAlertsDirectory: React.FC = () => {
  const [activeCategory, setActiveCategory] =
    useState<PublicServiceAlertCategory>('all');

  const filteredLinks =
    activeCategory === 'all'
      ? PUBLIC_SERVICE_ALERT_LINKS
      : PUBLIC_SERVICE_ALERT_LINKS.filter((item) => item.category === activeCategory);

  return (
    <section
      id="public-service-alerts"
      className="mx-auto max-w-[1200px] px-6 py-16 border-t border-slate-200"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-slate-500">
            Canadian Public Safety &amp; Preparedness
          </p>
          <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Public Service Alerts
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Public service announcements, Ontario weather advisories, and emergency alert bulletins from{' '}
            <a
              href="http://publicservicealerts.ca/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-red-700 hover:underline underline-offset-4"
            >
              publicservicealerts.ca
            </a>{' '}
            alongside national Canadian emergency alerting portals.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter Public Service Alerts resources"
          className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1 self-start lg:self-auto"
        >
          {FILTER_TABS.map((tab) => {
            const isActive = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() =>
                  setActiveCategory((prev) => (prev === tab.id ? 'all' : tab.id))
                }
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredLinks.map((item) => (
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

            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>{item.organization}</span>
              <span className="font-mono text-slate-700">{item.domain}</span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
};
