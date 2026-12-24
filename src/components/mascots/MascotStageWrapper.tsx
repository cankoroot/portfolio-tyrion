'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import type { Locale } from '@/types/content';
import {
  MASCOTS_CONTROL_EVENT,
  type MascotsControlAction,
} from './mascot-events';

const LazyMascotStage = dynamic(
  () => import('./MascotStage').then((mod) => mod.MascotStage),
  { ssr: false }
);

export function MascotStageWrapper({ locale }: { locale: Locale }) {
  const [mounted, setMounted] = React.useState(false);
  const [initialAction, setInitialAction] =
    React.useState<MascotsControlAction | null>(null);
  const childReadyRef = React.useRef(false);

  const handleReadyStateChange = React.useCallback((ready: boolean) => {
    childReadyRef.current = ready;
  }, []);

  React.useEffect(() => {
    let idleId: number | null = null;
    let fallbackTimer: number | null = null;
    let isMounted = false;

    const mountNow = () => {
      if (isMounted) return;
      isMounted = true;
      setMounted(true);
    };

    const onControl = (event: Event) => {
      if (childReadyRef.current) return;
      const detail = (event as CustomEvent<MascotsControlAction>).detail;
      if (detail === 'summon' || detail === 'on' || detail === 'off') {
        setInitialAction(detail);
        if (!isMounted) {
          isMounted = true;
          setMounted(true);
        }
      }
    };

    window.addEventListener(MASCOTS_CONTROL_EVENT, onControl);

    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(mountNow, { timeout: 2500 });
    } else {
      fallbackTimer = window.setTimeout(mountNow, 1500);
    }

    return () => {
      window.removeEventListener(MASCOTS_CONTROL_EVENT, onControl);
      if (idleId !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
      }
    };
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <LazyMascotStage
      locale={locale}
      initialAction={initialAction}
      onReadyStateChange={handleReadyStateChange}
    />
  );
}
