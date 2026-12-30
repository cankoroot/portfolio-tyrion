'use client';

import * as React from 'react';
import { RefreshCw } from 'lucide-react';
import type { LocalizedQuote } from '@/types/content';

export function FooterRandomQuote({
  quotes,
  refreshLabel,
}: {
  quotes: LocalizedQuote[];
  refreshLabel: string;
}) {
  const [index, setIndex] = React.useState(0);

  React.useEffect(() => {
    if (quotes.length <= 1) return;
    const rafId = window.requestAnimationFrame(() => {
      const picked = Math.floor(Math.random() * quotes.length);
      setIndex(picked);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [quotes.length]);

  if (quotes.length === 0) {
    return null;
  }

  const safeIndex = index < quotes.length ? index : 0;
  const active = quotes[safeIndex];

  const handleNext = () => {
    if (quotes.length <= 1) return;
    setIndex((prev) => (prev + 1) % quotes.length);
  };

  return (
    <div className="mt-5 flex max-w-md items-start justify-between gap-3 border-l-2 border-[#ff4d00]/70 bg-[#121316]/60 px-3.5 py-2.5">
      <div className="space-y-1">
        <p className="font-mono text-[11px] leading-relaxed text-[#f0ede6]/88">
          “{active.text}”
        </p>
        {active.author ? (
          <p className="font-mono text-[10px] tracking-[0.08em] text-[#8a8984]">
            — {active.author}
          </p>
        ) : null}
      </div>
      {quotes.length > 1 ? (
        <button
          type="button"
          onClick={handleNext}
          title={refreshLabel}
          aria-label={refreshLabel}
          className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[2px] border border-[#f0ede6]/14 text-[#8a8984] transition-colors hover:border-[#ff4d00] hover:text-[#ff4d00]"
        >
          <RefreshCw className="h-3 w-3" />
        </button>
      ) : null}
    </div>
  );
}
