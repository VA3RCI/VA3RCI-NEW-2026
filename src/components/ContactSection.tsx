import React, { useState } from 'react';
import { Check, Copy, Mail, Send } from 'lucide-react';
import { StationProfile } from '../types/station';

interface ContactSectionProps {
  station: StationProfile;
}

interface QslFormState {
  senderCallSign: string;
  senderEmail: string;
  bandMode: string;
  utcTimestamp: string;
  rstReport: string;
  message: string;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ station }) => {
  const [copiedField, setCopiedField] = useState<'email' | 'qsl' | null>(null);
  const [form, setForm] = useState<QslFormState>({
    senderCallSign: '',
    senderEmail: '',
    bandMode: '20m SSB',
    utcTimestamp: '',
    rstReport: '59',
    message: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [submittedSummary, setSubmittedSummary] = useState<string | null>(null);

  const handleCopy = async (value: string, field: 'email' | 'qsl') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 1800);
    } catch {
      setCopiedField(null);
    }
  };

  const fillCurrentUtc = () => {
    const now = new Date();
    const formatted = `${now.toISOString().slice(0, 10)} ${String(now.getUTCHours()).padStart(2, '0')}:${String(now.getUTCMinutes()).padStart(2, '0')} UTC`;
    setForm((prev) => ({ ...prev, utcTimestamp: formatted }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const call = form.senderCallSign.trim().toUpperCase();
    const email = form.senderEmail.trim();
    const msg = form.message.trim();

    if (!call) {
      setError('Please enter your call sign or name.');
      return;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid return email address.');
      return;
    }
    if (!msg) {
      setError('Please include a signal report or message.');
      return;
    }

    const summaryLines = [
      `To: ${station.callSign} (${station.operatorName})`,
      `From: ${call} (${email})`,
      `Band / Mode: ${form.bandMode}`,
      `UTC Time: ${form.utcTimestamp || 'Not specified'}`,
      `RST Report: ${form.rstReport || 'N/A'}`,
      `Message: ${msg}`,
    ].join('\n');

    setSubmittedSummary(summaryLines);
  };

  const buildMailtoHref = () => {
    const subject = encodeURIComponent(
      `QSL / Station Contact for ${station.callSign}${form.senderCallSign ? ` from ${form.senderCallSign.trim().toUpperCase()}` : ''}`
    );
    const body = encodeURIComponent(submittedSummary || '');
    return `mailto:${station.email}?subject=${subject}&body=${body}`;
  };

  return (
    <section
      id="contact"
      className="mx-auto max-w-[1200px] px-6 py-16 border-t border-slate-200"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Direct Contact Details */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs font-medium tracking-wide text-slate-500">
              Direct Contact &amp; QSL Information
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              Reach {station.callSign}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              For QSL card confirmations, sked requests, local net inquiries, or technical correspondence, reach out directly by email or via the RAC QSL Bureau.
            </p>
          </div>

          <dl className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
            <div className="px-5 py-4 flex items-center justify-between gap-4">
              <div>
                <dt className="text-xs font-medium text-slate-500">Operator</dt>
                <dd className="mt-0.5 text-sm font-semibold text-slate-900">
                  {station.operatorName} · {station.callSign}
                </dd>
              </div>
              <span className="text-xs text-slate-500">{station.licenseClass}</span>
            </div>

            <div className="px-5 py-4 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <dt className="text-xs font-medium text-slate-500">Station Email</dt>
                <dd className="mt-0.5 truncate text-sm font-medium text-slate-900">
                  <a
                    href={`mailto:${station.email}`}
                    className="hover:text-red-700 hover:underline underline-offset-4"
                  >
                    {station.email}
                  </a>
                </dd>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(station.email, 'email')}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {copiedField === 'email' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            <div className="px-5 py-4">
              <dt className="text-xs font-medium text-slate-500">QTH &amp; Coordinates</dt>
              <dd className="mt-0.5 text-sm text-slate-800">
                {station.qth}
                <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                <span className="font-mono">Grid {station.gridSquare}</span>
                <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                <span className="font-mono">ITU {station.ituZone} / CQ {station.cqZone}</span>
              </dd>
            </div>

            <div className="px-5 py-4">
              <dt className="text-xs font-medium text-slate-500">QSL Routing</dt>
              <dd className="mt-0.5 text-sm text-slate-800">{station.qslInfo}</dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href={`mailto:${station.email}?subject=${encodeURIComponent(`Amateur Radio Contact — ${station.callSign}`)}`}
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>Email {station.callSign}</span>
            </a>
            <a
              href="https://www.rac.ca/services/qsl-bureau/"
              target="_blank"
              rel="noopener noreferrer"
              className="whitespace-nowrap shrink-0 text-sm font-medium text-slate-700 hover:text-slate-900 hover:underline underline-offset-4"
            >
              RAC QSL Bureau Guide
            </a>
          </div>
        </div>

        {/* Right: QSL & Message Composer */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Send QSL Report or Station Message
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Prepare a formatted QSO confirmation or direct message to {station.email}.
            </p>
          </div>

          {submittedSummary ? (
            <div className="mt-6 space-y-5">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-950">
                <p className="font-semibold">QSL Report Ready</p>
                <p className="mt-1 text-xs text-emerald-800">
                  Launch your email client to send this formatted report directly to {station.email}, or copy it to your clipboard.
                </p>
              </div>

              <pre className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-800">
                {submittedSummary}
              </pre>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={buildMailtoHref()}
                  className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700 transition-colors"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Open in Email Client</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(submittedSummary, 'qsl')}
                  className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {copiedField === 'qsl' ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                      <span>Copied Summary</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-slate-400" aria-hidden="true" />
                      <span>Copy Summary</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setSubmittedSummary(null)}
                  className="whitespace-nowrap shrink-0 px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Edit Message
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800"
                >
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="qsl-callsign"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Your Call Sign or Name
                  </label>
                  <input
                    id="qsl-callsign"
                    type="text"
                    placeholder="e.g. VA3XYZ"
                    value={form.senderCallSign}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, senderCallSign: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="qsl-email"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Return Email
                  </label>
                  <input
                    id="qsl-email"
                    type="email"
                    placeholder="operator@example.ca"
                    value={form.senderEmail}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, senderEmail: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="qsl-band"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Band &amp; Mode
                  </label>
                  <select
                    id="qsl-band"
                    value={form.bandMode}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, bandMode: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 cursor-pointer"
                  >
                    <option value="80m SSB">80m SSB</option>
                    <option value="40m SSB">40m SSB</option>
                    <option value="40m CW">40m CW</option>
                    <option value="20m SSB">20m SSB</option>
                    <option value="20m FT8">20m FT8</option>
                    <option value="15m SSB">15m SSB</option>
                    <option value="10m SSB">10m SSB</option>
                    <option value="2m FM">2m FM</option>
                    <option value="70cm FM">70cm FM</option>
                    <option value="General Inquiry">General Inquiry</option>
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="qsl-utc"
                      className="block text-xs font-medium text-slate-700"
                    >
                      UTC Date &amp; Time
                    </label>
                    <button
                      type="button"
                      onClick={fillCurrentUtc}
                      className="text-xs font-medium text-red-700 hover:underline underline-offset-2 cursor-pointer"
                    >
                      Use Now
                    </button>
                  </div>
                  <input
                    id="qsl-utc"
                    type="text"
                    placeholder="2026-12-13 16:54 UTC"
                    value={form.utcTimestamp}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, utcTimestamp: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="qsl-rst"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Signal Report (RST)
                  </label>
                  <input
                    id="qsl-rst"
                    type="text"
                    placeholder="59 / 599 / -08 dB"
                    value={form.rstReport}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, rstReport: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="qsl-message"
                  className="block text-xs font-medium text-slate-700"
                >
                  QSO Notes or Message
                </label>
                <textarea
                  id="qsl-message"
                  rows={3}
                  placeholder="Frequency, rig/antenna notes, QSL request, or greeting..."
                  value={form.message}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, message: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                  required
                />
              </div>

              <div className="flex items-center justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 cursor-pointer"
                >
                  <span>Prepare QSL Message</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
