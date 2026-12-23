'use client';

import * as React from 'react';
import { webglBridge } from '@/lib/webgl-bridge';

type HeadingTag = 'h1' | 'h2' | 'h3' | 'p';

export interface KineticHeadingProps {
  as?: HeadingTag;
  className?: string;
  children: React.ReactNode;
  intensity?: number;
}

export function KineticHeading({
  as = 'h2',
  className,
  children,
  intensity = 1,
}: KineticHeadingProps) {
  const ref = React.useRef<HTMLElement | null>(null);

  React.useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === 'undefined') {
      return;
    }

    const mqDesktop = window.matchMedia('(min-width: 768px)');
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    let rafId: number | null = null;
    let currentSkew = 0;
    let currentTracking = 0;
    const safeIntensity = Number.isFinite(intensity)
      ? Math.min(2, Math.max(0, intensity))
      : 1;

    const resetStyles = () => {
      el.style.transform = '';
      el.style.letterSpacing = '';
      currentSkew = 0;
      currentTracking = 0;
    };

    const tick = () => {
      if (!mqDesktop.matches || mqReduced.matches) {
        resetStyles();
        rafId = null;
        return;
      }

      const vel = Number.isFinite(webglBridge.scrollVelocity)
        ? webglBridge.scrollVelocity
        : 0;
      const targetSkew = Math.max(
        -1.8,
        Math.min(1.8, vel * 0.085 * safeIntensity)
      );
      const targetTracking = Math.max(
        -0.015,
        Math.min(0.025, Math.abs(vel) * 0.0007 * safeIntensity)
      );

      currentSkew += (targetSkew - currentSkew) * 0.14;
      currentTracking += (targetTracking - currentTracking) * 0.12;

      if (Math.abs(currentSkew) < 0.008 && Math.abs(currentTracking) < 0.0004) {
        if (el.style.transform || el.style.letterSpacing) {
          el.style.transform = '';
          el.style.letterSpacing = '';
        }
      } else {
        el.style.transform = `skewX(${currentSkew.toFixed(3)}deg)`;
        el.style.letterSpacing = `${currentTracking.toFixed(4)}em`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const syncState = () => {
      if (mqDesktop.matches && !mqReduced.matches) {
        if (rafId === null) {
          rafId = window.requestAnimationFrame(tick);
        }
      } else {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        resetStyles();
      }
    };

    syncState();
    mqDesktop.addEventListener('change', syncState);
    mqReduced.addEventListener('change', syncState);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      mqDesktop.removeEventListener('change', syncState);
      mqReduced.removeEventListener('change', syncState);
      resetStyles();
    };
  }, [intensity]);

  const setNodeRef = React.useCallback((node: HTMLElement | null) => {
    ref.current = node;
  }, []);

  if (as === 'h1') {
    return (
      <h1 ref={setNodeRef} className={className}>
        {children}
      </h1>
    );
  }
  if (as === 'h3') {
    return (
      <h3 ref={setNodeRef} className={className}>
        {children}
      </h3>
    );
  }
  if (as === 'p') {
    return (
      <p ref={setNodeRef} className={className}>
        {children}
      </p>
    );
  }
  return (
    <h2 ref={setNodeRef} className={className}>
      {children}
    </h2>
  );
}
