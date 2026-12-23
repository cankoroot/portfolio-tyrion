'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { Activity, X } from 'lucide-react';
import { getDictionary } from '@/lib/i18n';
import type { Locale } from '@/types/content';

export const TOGGLE_PERF_HUD_EVENT = 'cankoroot:toggle-perf-hud';

export function dispatchTogglePerfHud(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(TOGGLE_PERF_HUD_EVENT));
  }
}

interface PerformanceMemoryLike {
  usedJSHeapSize?: number;
}

interface PerformanceWithMemory extends Performance {
  memory?: PerformanceMemoryLike;
}

function readHeapMb(): string | null {
  if (typeof performance === 'undefined') return null;
  const perf = performance as PerformanceWithMemory;
  const used = perf.memory?.usedJSHeapSize;
  if (typeof used !== 'number' || !Number.isFinite(used) || used <= 0) {
    return null;
  }
  return `${(used / (1024 * 1024)).toFixed(1)} MB`;
}

export function PerfHud({ locale }: { locale: Locale }) {
  const pathname = usePathname() || `/${locale}`;
  const isHome = pathname === '/' || pathname === '/tr' || pathname === '/en';
  const dict = getDictionary(locale).lab.perfHud;

  const [open, setOpen] = React.useState(false);
  const [fps, setFps] = React.useState<number>(0);
  const [lcpMs, setLcpMs] = React.useState<number | null>(null);
  const [cls, setCls] = React.useState<number | null>(null);
  const [heapMb, setHeapMb] = React.useState<string | null>(null);

  React.useEffect(() => {
    const onToggle = () => setOpen((prev) => !prev);
    window.addEventListener(TOGGLE_PERF_HUD_EVENT, onToggle);
    return () => window.removeEventListener(TOGGLE_PERF_HUD_EVENT, onToggle);
  }, []);

  React.useEffect(() => {
    if (!open || typeof window === 'undefined') {
      return;
    }

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const sampleWindowMs = reducedMotion ? 1000 : 500;

    let rafId = 0;
    let frames = 0;
    let lastSample = performance.now();

    const tick = (now: number) => {
      frames += 1;
      const elapsed = now - lastSample;
      if (elapsed >= sampleWindowMs) {
        const nextFps = Math.round((frames * 1000) / Math.max(1, elapsed));
        setFps(nextFps);
        setHeapMb(readHeapMb());
        frames = 0;
        lastSample = now;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const initHeapTimer = window.setTimeout(() => {
      setHeapMb(readHeapMb());
    }, 0);
    rafId = window.requestAnimationFrame(tick);

    let lcpObserver: PerformanceObserver | null = null;
    let clsObserver: PerformanceObserver | null = null;
    let clsTotal = 0;

    if (typeof PerformanceObserver !== 'undefined') {
      try {
        lcpObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const last = entries[entries.length - 1];
          if (last && Number.isFinite(last.startTime)) {
            setLcpMs(Math.round(last.startTime));
          }
        });
        lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });
      } catch {
        lcpObserver = null;
      }

      try {
        clsObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            const layoutEntry = entry as PerformanceEntry & {
              value?: number;
              hadRecentInput?: boolean;
            };
            if (
              !layoutEntry.hadRecentInput &&
              typeof layoutEntry.value === 'number' &&
              Number.isFinite(layoutEntry.value)
            ) {
              clsTotal += layoutEntry.value;
            }
          }
          setCls(Number(clsTotal.toFixed(3)));
        });
        clsObserver.observe({ type: 'layout-shift', buffered: true });
      } catch {
        clsObserver = null;
      }
    }

    return () => {
      window.clearTimeout(initHeapTimer);
      window.cancelAnimationFrame(rafId);
      lcpObserver?.disconnect();
      clsObserver?.disconnect();
    };
  }, [open]);

  if (!open) {
    return null;
  }

  return (
    <aside
      aria-label={dict.title}
      aria-live="off"
      className="no-print fixed bottom-4 right-4 z-[60] w-60 overflow-hidden rounded-[2px] border border-[#f0ede6]/22 bg-[#0a0b0c]/95 shadow-2xl backdrop-blur-sm"
    >
      <div className="flex items-center justify-between border-b border-[#f0ede6]/12 bg-[#121316] px-3 py-1.5">
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] text-[#ff4d00] uppercase">
          <Activity className="h-3 w-3" />
          <span>{dict.title}</span>
        </span>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label={dict.close}
          className="inline-flex h-5 w-5 items-center justify-center rounded-[1px] text-[#8a8984] transition-colors hover:text-[#ff4d00]"
        >
          <X className="h-3 w-3" />
        </button>
      </div>

      <dl className="divide-y divide-[#f0ede6]/8 px-3 py-1.5 font-mono text-[11px]">
        <div className="flex items-center justify-between py-1">
          <dt className="text-[#8a8984]">FPS</dt>
          <dd className="font-semibold text-[#f0ede6]">{fps > 0 ? fps : '—'}</dd>
        </div>
        <div className="flex items-center justify-between py-1">
          <dt className="text-[#8a8984]">WEBGL</dt>
          <dd className={isHome ? 'text-[#22c55e]' : 'text-[#8a8984]'}>
            {isHome ? dict.webglActive : dict.webglPaused}
          </dd>
        </div>
        <div className="flex items-center justify-between py-1">
          <dt className="text-[#8a8984]">LCP</dt>
          <dd className="text-[#f0ede6]">
            {lcpMs !== null ? `${lcpMs} ms` : '—'}
          </dd>
        </div>
        <div className="flex items-center justify-between py-1">
          <dt className="text-[#8a8984]">CLS</dt>
          <dd className="text-[#f0ede6]">
            {cls !== null ? cls.toFixed(3) : '—'}
          </dd>
        </div>
        {heapMb ? (
          <div className="flex items-center justify-between py-1">
            <dt className="text-[#8a8984]">HEAP</dt>
            <dd className="text-[#f0ede6]">{heapMb}</dd>
          </div>
        ) : null}
      </dl>
    </aside>
  );
}
