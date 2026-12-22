'use client';

import * as React from 'react';
import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react';
import { getDictionary } from '@/lib/i18n';
import { SITE_CONFIG } from '@/lib/site-config';
import { safeExternalUrl } from '@/lib/utils';
import type { Locale } from '@/types/content';

export function ContactSocialBand({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale).contact.socialBand;
  const [copied, setCopied] = React.useState(false);
  const copyTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.email);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        copyTimerRef.current = null;
        setCopied(false);
      }, 1800);
    } catch {
      setCopied(false);
    }
  };

  const links = [
    { label: 'GITHUB', url: safeExternalUrl(SITE_CONFIG.social.github) },
    { label: 'LINKEDIN', url: safeExternalUrl(SITE_CONFIG.social.linkedin) },
    { label: 'X / TWITTER', url: safeExternalUrl(SITE_CONFIG.social.x) },
  ].filter((item): item is { label: string; url: string } => Boolean(item.url));

  return (
    <section className="border-t border-[#f0ede6]/14 pt-12">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
        <p className="font-mono text-xs tracking-[0.18em] text-[#ff4d00] uppercase">
          {dict.eyebrow}
        </p>
        <p className="font-mono text-[11px] text-[#8a8984] uppercase">
          {SITE_CONFIG.location} · {SITE_CONFIG.availability[locale]}
        </p>
      </div>

      <h2 className="font-display mt-3 text-2xl font-semibold tracking-[-0.03em] text-[#f0ede6] sm:text-3xl">
        {dict.title}
      </h2>

      <div className="mt-8 grid border-y border-[#f0ede6]/12 md:grid-cols-12 md:divide-x md:divide-[#f0ede6]/12">
        <div className="flex flex-col justify-between gap-4 py-6 md:col-span-6 md:pr-8">
          <div className="space-y-1">
            <span className="font-mono text-[10px] tracking-[0.16em] text-[#8a8984] uppercase">
              {dict.directEmail}
            </span>
            <a
              href={`mailto:${SITE_CONFIG.email}`}
              className="font-display flex items-center gap-3 text-2xl font-medium tracking-[-0.025em] text-[#f0ede6] transition-colors hover:text-[#ff4d00] sm:text-3xl"
            >
              <Mail className="h-5 w-5 shrink-0 text-[#ff4d00]" />
              <span className="break-all">{SITE_CONFIG.email}</span>
            </a>
          </div>

          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex w-fit items-center gap-2 rounded-[2px] border border-[#f0ede6]/18 bg-[#121316] px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] text-[#f0ede6] uppercase transition-colors hover:border-[#ff4d00] hover:text-[#ff4d00]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#ff4d00]" />
                <span>{dict.copiedEmail}</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>{dict.copyEmail}</span>
              </>
            )}
          </button>
        </div>

        <div className="divide-y divide-[#f0ede6]/12 border-t border-[#f0ede6]/12 md:col-span-6 md:border-t-0">
          {links.map((item) => (
            <a
              key={item.label}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between py-5 font-mono text-xs tracking-[0.16em] text-[#f0ede6] transition-colors hover:text-[#ff4d00] md:px-6"
            >
              <span>{item.label}</span>
              <ArrowUpRight className="h-4 w-4 text-[#8a8984] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#ff4d00]" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
