'use client';

import * as React from 'react';
import { ArrowUpRight, Check, Link2 } from 'lucide-react';
import { getDictionary, localizeHref } from '@/lib/i18n';
import { SITE_CONFIG } from '@/lib/site-config';
import type { Locale } from '@/types/content';

export interface ShareBarProps {
  locale: Locale;
  slug: string;
  title: string;
}

export function ShareBar({ locale, slug, title }: ShareBarProps) {
  const dict = getDictionary(locale).blog.share;
  const [copied, setCopied] = React.useState(false);
  const timerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const canonicalUrl = `${SITE_CONFIG.siteUrl.replace(/\/+$/, '')}${localizeHref(
    locale,
    `/blog/${encodeURIComponent(slug)}`
  )}`;

  const xShareUrl = `https://x.com/intent/tweet?text=${encodeURIComponent(
    title
  )}&url=${encodeURIComponent(canonicalUrl)}`;
  const linkedInShareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    canonicalUrl
  )}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(canonicalUrl);
      setCopied(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        setCopied(false);
      }, 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="no-print relative flex flex-wrap items-center justify-between gap-4 border-y border-[#f0ede6]/12 py-4">
      <p className="font-mono text-[10px] tracking-[0.16em] text-[#8a8984] uppercase">
        {dict.label}
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void handleCopy()}
          aria-label={copied ? dict.copied : dict.copyLink}
          className="inline-flex h-8 items-center gap-1.5 rounded-[2px] border border-[#f0ede6]/18 bg-[#121316] px-3 font-mono text-[10px] font-medium tracking-[0.12em] text-[#f0ede6] uppercase transition-colors hover:border-[#ff4d00] hover:text-[#ff4d00]"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-[#ff4d00]" />
          ) : (
            <Link2 className="h-3.5 w-3.5" />
          )}
          <span>{copied ? dict.copied : dict.copyLink}</span>
        </button>

        <a
          href={xShareUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={dict.shareX}
          className="inline-flex h-8 items-center gap-1.5 rounded-[2px] border border-[#f0ede6]/18 bg-[#121316] px-3 font-mono text-[10px] font-medium tracking-[0.12em] text-[#f0ede6] uppercase transition-colors hover:border-[#ff4d00] hover:text-[#ff4d00]"
        >
          <span>{dict.shareX}</span>
          <ArrowUpRight className="h-3 w-3 text-[#8a8984]" />
        </a>

        <a
          href={linkedInShareUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={dict.shareLinkedIn}
          className="inline-flex h-8 items-center gap-1.5 rounded-[2px] border border-[#f0ede6]/18 bg-[#121316] px-3 font-mono text-[10px] font-medium tracking-[0.12em] text-[#f0ede6] uppercase transition-colors hover:border-[#ff4d00] hover:text-[#ff4d00]"
        >
          <span>{dict.shareLinkedIn}</span>
          <ArrowUpRight className="h-3 w-3 text-[#8a8984]" />
        </a>
      </div>

      {copied ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-[76] rounded-[2px] border border-[#ff4d00] bg-[#0e1013] px-4 py-2.5 font-mono text-[11px] tracking-[0.12em] text-[#f0ede6] uppercase shadow-xl"
        >
          <span className="mr-2 inline-block h-1.5 w-1.5 bg-[#ff4d00]" />
          {dict.toastCopied}
        </div>
      ) : null}
    </div>
  );
}
