'use client';

import * as React from 'react';
import nowData from '@/data/now.json';
import { getDictionary } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { Locale } from '@/types/content';

type StatusKind = 'coding' | 'available' | 'afk';

function resolveIstanbulClock(): { time: string; status: StatusKind } {
  const now = new Date();
  const timeFmt = new Intl.DateTimeFormat('tr-TR', {
    timeZone: 'Europe/Istanbul',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const hourFmt = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Istanbul',
    hour: 'numeric',
    hour12: false,
  });

  const time = timeFmt.format(now);
  const mode = nowData.statusMode;
  if (mode === 'coding' || mode === 'available' || mode === 'afk') {
    return { time, status: mode };
  }

  const hour = Number.parseInt(hourFmt.format(now), 10);
  if (Number.isFinite(hour) && hour >= 9 && hour < 18) {
    return { time, status: 'available' };
  }
  if (Number.isFinite(hour) && (hour >= 18 || hour < 1)) {
    return { time, status: 'coding' };
  }
  return { time, status: 'afk' };
}

export function StatusBar({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale).statusBar;
  const [snapshot, setSnapshot] = React.useState<{
    time: string;
    status: StatusKind;
  } | null>(null);

  React.useEffect(() => {
    const update = () => {
      setSnapshot(resolveIstanbulClock());
    };
    const bootTimer = window.setTimeout(update, 0);
    const interval = window.setInterval(update, 30_000);
    return () => {
      window.clearTimeout(bootTimer);
      window.clearInterval(interval);
    };
  }, []);

  const dotClass =
    snapshot?.status === 'available'
      ? 'bg-[#22c55e]'
      : snapshot?.status === 'coding'
        ? 'bg-[#ff4d00]'
        : 'bg-[#8a8984]';

  const statusLabel = snapshot ? dict[snapshot.status] : dict.available;

  return (
    <div className="inline-flex flex-wrap items-center gap-3 font-mono text-[11px] text-[#8a8984]">
      <span className="inline-flex items-center gap-1.5 text-[#f0ede6]/88">
        <span className={cn('h-1.5 w-1.5', dotClass)} aria-hidden="true" />
        <span className="uppercase tracking-[0.12em]">{statusLabel}</span>
      </span>
      <span aria-hidden="true" className="text-[#f0ede6]/25">
        /
      </span>
      <span>
        {dict.istanbul} · {snapshot ? snapshot.time : '--:--'} GMT+3
      </span>
    </div>
  );
}
