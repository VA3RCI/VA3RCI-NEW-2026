import React from 'react';

interface HeaderProps {
  callSign: string;
}

export const Header: React.FC<HeaderProps> = ({ callSign }) => {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-[#f6f7f8]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1200px] items-center justify-start gap-8 px-6 py-4">
        <a
          href="#top"
          className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 rounded"
        >
          {callSign}
        </a>

        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <a
            href="#clock"
            className="whitespace-nowrap shrink-0 py-1 hover:text-slate-900 hover:underline underline-offset-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 rounded"
          >
            GMT Clock
          </a>
          <a
            href="#canadian-links"
            className="whitespace-nowrap shrink-0 py-1 hover:text-slate-900 hover:underline underline-offset-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 rounded"
          >
            Canadian Links
          </a>
        </nav>
      </div>
    </header>
  );
};
