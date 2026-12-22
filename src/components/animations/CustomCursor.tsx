'use client';

import * as React from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { getDictionary } from '@/lib/i18n';
import type { Locale } from '@/types/content';

function subscribeDesktopFinePointer(callback: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }
  const mqFine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  mqFine.addEventListener('change', callback);
  mqMotion.addEventListener('change', callback);
  return () => {
    mqFine.removeEventListener('change', callback);
    mqMotion.removeEventListener('change', callback);
  };
}

function getDesktopFinePointerSnapshot(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  return (
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function CustomCursor({ locale }: { locale: Locale }) {
  const enabled = React.useSyncExternalStore(
    subscribeDesktopFinePointer,
    getDesktopFinePointerSnapshot,
    () => false
  );
  const labels = getDictionary(locale).cursor;

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const opacity = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 520, damping: 38, mass: 0.25 });
  const y = useSpring(rawY, { stiffness: 520, damping: 38, mass: 0.25 });
  const [badgeText, setBadgeText] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!enabled) {
      return;
    }

    const resolveLabel = (el: Element | null): string | null => {
      const target = el?.closest('[data-cursor]');
      if (!target) return null;
      const mode = target.getAttribute('data-cursor')?.toLowerCase();
      switch (mode) {
        case 'view':
          return labels.view;
        case 'read':
          return labels.read;
        case 'copy':
          return labels.copy;
        case 'copied':
          return labels.copied;
        case 'pulse':
          return labels.pulse;
        case 'drag':
          return labels.drag;
        default:
          return mode ? mode.toUpperCase() : null;
      }
    };

    const onMove = (event: MouseEvent) => {
      if (!Number.isFinite(event.clientX) || !Number.isFinite(event.clientY)) {
        return;
      }
      rawX.set(event.clientX);
      rawY.set(event.clientY);
      opacity.set(1);

      const topEl = document.elementFromPoint(event.clientX, event.clientY);
      const nextLabel = resolveLabel(topEl instanceof Element ? topEl : null);
      setBadgeText((prev) => (prev === nextLabel ? prev : nextLabel));
    };

    const onLeave = () => {
      opacity.set(0);
      setBadgeText(null);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [enabled, rawX, rawY, opacity, labels]);

  if (!enabled) {
    return null;
  }

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[65]">
      <motion.div
        style={{
          x,
          y,
          opacity,
          translateX: badgeText ? '14px' : '-50%',
          translateY: badgeText ? '14px' : '-50%',
        }}
        className="fixed left-0 top-0"
      >
        {badgeText ? (
          <div className="rounded-[2px] border border-[#ff4d00] bg-[#0a0b0c]/95 px-2 py-0.5 font-mono text-[10px] font-medium tracking-[0.14em] text-[#ff4d00] uppercase">
            [ {badgeText} ]
          </div>
        ) : (
          <div className="h-[6px] w-[6px] bg-[#ff4d00]" />
        )}
      </motion.div>
    </div>
  );
}
