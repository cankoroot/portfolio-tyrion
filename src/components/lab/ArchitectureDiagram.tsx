'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import { CanvasErrorBoundary } from '@/components/ui/CanvasErrorBoundary';
import { getDictionary } from '@/lib/i18n';
import type { ArchitectureGraphData, Locale } from '@/types/content';

function DiagramPlaceholder() {
  return (
    <div className="blueprint-grid flex h-[310px] w-full items-center justify-center rounded-[2px] border border-[#f0ede6]/14 bg-[#0a0b0c] sm:h-[340px]">
      <span className="font-mono text-[11px] tracking-[0.16em] text-[#8a8984] uppercase">
        TOPOLOGY // STANDBY
      </span>
    </div>
  );
}

const ArchitectureDiagramCanvas = dynamic(
  () => import('./ArchitectureDiagramCanvas'),
  {
    ssr: false,
    loading: () => <DiagramPlaceholder />,
  }
);

export interface ArchitectureDiagramProps {
  graph: ArchitectureGraphData;
  locale: Locale;
}

export function ArchitectureDiagram({
  graph,
  locale,
}: ArchitectureDiagramProps) {
  const dict = getDictionary(locale).lab.architecture;
  const hostRef = React.useRef<HTMLDivElement | null>(null);
  const [shouldLoad, setShouldLoad] = React.useState(false);

  React.useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      const timer = window.setTimeout(() => setShouldLoad(true), 0);
      return () => window.clearTimeout(timer);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={hostRef} className="space-y-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <p className="font-mono text-xs tracking-[0.18em] text-[#ff4d00] uppercase">
            {dict.eyebrow}
          </p>
          <p className="mt-1 font-mono text-[11px] text-[#8a8984]">
            {dict.hint}
          </p>
        </div>
        <p className="font-mono text-[10px] tracking-[0.12em] text-[#8a8984] uppercase">
          {dict.interactiveHint}
        </p>
      </div>

      {shouldLoad ? (
        <CanvasErrorBoundary
          title={locale === 'tr' ? 'Diyagram yüklenemedi' : 'Diagram failed to render'}
          description={
            locale === 'tr'
              ? 'Etkileşimli mimari görünüm geçici olarak kullanılamıyor. Yeniden deneyebilirsiniz.'
              : 'The interactive topology canvas is temporarily unavailable. You can retry.'
          }
          retryLabel={locale === 'tr' ? 'Yeniden Dene' : 'Retry'}
        >
          <ArchitectureDiagramCanvas graph={graph} locale={locale} />
        </CanvasErrorBoundary>
      ) : (
        <DiagramPlaceholder />
      )}
    </div>
  );
}
