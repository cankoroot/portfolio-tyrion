'use client';

import { cn } from '@/lib/utils';
import type { Locale } from '@/types/content';

export interface PresenceBadgeProps {
  online: boolean;
  locale: Locale;
  compact?: boolean;
  className?: string;
}

export function PresenceBadge({
  online,
  locale,
  compact = false,
  className,
}: PresenceBadgeProps) {
  const text = online
    ? locale === 'tr'
      ? 'ÇEVRİMİÇİ'
      : 'ONLINE'
    : compact
      ? locale === 'tr'
        ? 'ÇEVRİMDIŞI'
        : 'OFFLINE'
      : locale === 'tr'
        ? 'ŞU AN ÇEVRİMDIŞI — MESAJ BIRAKABİLİRSİNİZ'
        : 'CURRENTLY OFFLINE — LEAVE A MESSAGE';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-[1px] border px-2.5 py-1 font-mono text-[10px] font-medium tracking-[0.14em] uppercase',
        online
          ? 'border-[#22c55e]/50 bg-[#22c55e]/10 text-[#86efac]'
          : 'border-[#d97706]/45 bg-[#d97706]/10 text-[#fcd34d]',
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'h-1.5 w-1.5 shrink-0',
          online ? 'bg-[#22c55e]' : 'bg-[#d97706]'
        )}
      />
      <span>{text}</span>
    </span>
  );
}
