import React, { useState } from 'react';
import { Check, Copy, Mail, ShieldCheck } from 'lucide-react';
import { APPROVED_QSL_ENTRIES } from '../data/qslEntries';
import { DEFAULT_STATION_PROFILE } from '../types/station';

const MAX_COMMENT_LENGTH = 400;
const CALLSIGN_REGEX = /^[A-Z0-9][A-Z0-9/]{1,15}$/;

export const QslWallSection: React.FC = () => {
  const stationEmail = DEFAULT_STATION_PROFILE.email;
  const [callSign, setCallSign] = useState('');
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [rst, setRst] = useState('');
  const [comment, setComment] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submittedText, setSubmittedText] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const buildEntryText = (
    cleanCall: string,
    cleanName: string,
    cleanLocation: string,
    cleanRst: string,
    cleanComment: string
  ) => {
    const lines = [`Callsign: ${cleanCall}`];
    if (cleanName) lines.push(`Name: ${cleanName}`);
    if (cleanLocation) lines.push(`Location / Grid: ${cleanLocation}`);
    if (cleanRst) lines.push(`Signal Report (RST): ${cleanRst}`);
    lines.push(`Date (UTC): ${new Date().toISOString().slice(0, 10)}`);
    lines.push('');
    lines.push('Comment:');
    lines.push(cleanComment);
    return lines.join('\n');
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    // Ignore automated bot submissions silently
    if (honeypot.trim().length > 0) return;

    const cleanCall = callSign.trim().toUpperCase().replace(/\s+/g, '');
    const cleanName = name.trim().slice(0, 60);
    const cleanLocation = location.trim().slice(0, 60);
    const cleanRst = rst.trim().slice(0, 16);
    const cleanComment = comment.trim().slice(0, MAX_COMMENT_LENGTH);

    if (!CALLSIGN_REGEX.test(cleanCall)) {
      setError('Please enter a valid callsign (letters, numbers, or /).');
      return;
    }

    if (cleanComment.length < 2) {
      setError('Please enter a short comment or greeting.');
      return;
    }

    const bodyText = buildEntryText(
      cleanCall,
      cleanName,
      cleanLocation,
      cleanRst,
      cleanComment
    );
    const subject = `VA3RCI QSL Wall Entry - ${cleanCall}`;
    const mailtoUrl = `mailto:${stationEmail}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(bodyText)}`;

    setSubmittedText(`To: ${stationEmail}\nSubject: ${subject}\n\n${bodyText}`);
    setCopied(false);

    // Use a temporary anchor click without target="_blank" to match site mailto convention
    const link = document.createElement('a');
    link.href = mailtoUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyEntry = async () => {
    if (!submittedText) return;
    try {
      await navigator.clipboard.writeText(submittedText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="qsl-wall"
      className="mx-auto max-w-[1200px] px-6 py-16 border-t border-slate-200"
    >
      <div className="max-w-2xl">
        <p className="text-xs font-medium tracking-wide text-slate-500">
          Visitor Guestbook
        </p>
        <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
          QSL Wall
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Welcome to the VA3RCI QSL Wall! Whether you checked in on the 444.800 repeater, listened via EchoLink, or stopped by online, please leave your callsign and comments below. Every entry is reviewed before it appears here so the wall stays friendly and spam-free.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="font-display text-base font-semibold text-slate-900">
            Sign the QSL Wall
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Submissions open an email to{' '}
            <a
              href={`mailto:${stationEmail}`}
              className="font-mono text-slate-700 hover:text-red-700 hover:underline underline-offset-2"
            >
              {stationEmail}
            </a>{' '}
            for review prior to posting.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            {/* Hidden honeypot field for basic spam bot filtering */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="qsl-website">Leave this blank</label>
              <input
                id="qsl-website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="qsl-callsign"
                  className="block text-xs font-medium text-slate-700"
                >
                  Callsign <span className="text-red-600">*</span>
                </label>
                <input
                  id="qsl-callsign"
                  type="text"
                  required
                  maxLength={16}
                  placeholder="VA3..."
                  value={callSign}
                  onChange={(e) => {
                    setCallSign(e.target.value.toUpperCase());
                    if (error) setError(null);
                  }}
                  className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm uppercase text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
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
                  maxLength={16}
                  placeholder="59"
                  value={rst}
                  onChange={(e) => setRst(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="qsl-name"
                  className="block text-xs font-medium text-slate-700"
                >
                  Name
                </label>
                <input
                  id="qsl-name"
                  type="text"
                  maxLength={60}
                  placeholder="Optional"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>

              <div>
                <label
                  htmlFor="qsl-location"
                  className="block text-xs font-medium text-slate-700"
                >
                  Location / Grid
                </label>
                <input
                  id="qsl-location"
                  type="text"
                  maxLength={60}
                  placeholder="Toronto, ON · FN03"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="qsl-comment"
                  className="block text-xs font-medium text-slate-700"
                >
                  Comments <span className="text-red-600">*</span>
                </label>
                <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                  {comment.length}/{MAX_COMMENT_LENGTH}
                </span>
              </div>
              <textarea
                id="qsl-comment"
                rows={3}
                required
                maxLength={MAX_COMMENT_LENGTH}
                placeholder="Share a quick QSL note, audio report, or 73s..."
                value={comment}
                onChange={(e) => {
                  setComment(e.target.value);
                  if (error) setError(null);
                }}
                className="mt-1 block w-full resize-none rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            {error && (
              <p role="alert" className="text-xs font-medium text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 cursor-pointer"
            >
              <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Send QSL Entry for Review</span>
            </button>
          </form>

          {submittedText && (
            <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-950">
              <p className="font-medium">
                Your email draft is ready. Using webmail? Copy your entry below and send it to{' '}
                <span className="font-mono">{stationEmail}</span>.
              </p>
              <button
                type="button"
                onClick={handleCopyEntry}
                className="mt-2.5 inline-flex items-center gap-1.5 rounded border border-emerald-300 bg-white px-2.5 py-1 text-xs font-medium text-emerald-900 hover:bg-emerald-50 transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy Entry Text</span>
                  </>
                )}
              </button>
            </div>
          )}

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2 text-[11px] text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>Moderated — only approved entries are published to the wall.</span>
          </div>
        </div>

        <div className="lg:col-span-7 relative overflow-hidden rounded-xl border border-sky-200 bg-gradient-to-br from-sky-100 via-blue-50 to-sky-200/85 p-7 sm:p-8 text-blue-950 shadow-sm min-h-[320px] flex flex-col">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-14 -top-14 h-56 w-56 rounded-full bg-white/60 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -left-10 h-48 w-48 rounded-full bg-sky-300/35 blur-2xl"
          />

          <div
            className={`relative z-10 flex flex-col ${
              APPROVED_QSL_ENTRIES.length === 0
                ? 'flex-1 items-center justify-center text-center'
                : ''
            }`}
          >
            <h3 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-blue-950">
              QSL Wall
            </h3>

            {APPROVED_QSL_ENTRIES.length > 0 && (
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {APPROVED_QSL_ENTRIES.map((entry) => (
                  <article
                    key={entry.id}
                    className="flex flex-col justify-between rounded-xl border border-sky-200/80 bg-white/95 p-5 text-slate-900 shadow-sm"
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-3">
                        <h4 className="font-mono text-base font-bold tracking-tight text-blue-950">
                          {entry.callSign}
                        </h4>
                        <span className="shrink-0 font-mono text-[11px] text-slate-500 tabular-nums">
                          {entry.date}
                        </span>
                      </div>
                      {(entry.name || entry.location || entry.rst) && (
                        <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-slate-500">
                          {entry.name && <span>{entry.name}</span>}
                          {entry.location && <span>{entry.location}</span>}
                          {entry.rst && (
                            <span className="font-mono text-slate-700">
                              RST {entry.rst}
                            </span>
                          )}
                        </div>
                      )}
                      <p className="mt-3 text-sm leading-relaxed text-slate-700">
                        {entry.comment}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
