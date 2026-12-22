'use client';

import * as React from 'react';
import { useAnimationFrame } from 'framer-motion';
import { webglBridge } from '@/lib/webgl-bridge';
import { cn } from '@/lib/utils';

export interface KineticTickerProps {
  items: string[];
  className?: string;
}

export function KineticTicker({ items, className }: KineticTickerProps) {
  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const offsetRef = React.useRef(0);

  useAnimationFrame((_, delta) => {
    const track = trackRef.current;
    if (!track) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 768;
    const baseSpeed = isDesktop ? 42 : 26;
    const velocityBoost = isDesktop
      ? Math.min(180, Math.abs(webglBridge.scrollVelocity) * 6.5)
      : 0;
    const direction = isDesktop ? webglBridge.scrollDirection : 1;

    const halfWidth = track.scrollWidth / 2;
    if (halfWidth <= 0) return;

    const dt = Math.min(delta, 50) / 1000;
    offsetRef.current -= direction * (baseSpeed + velocityBoost) * dt;

    if (offsetRef.current <= -halfWidth) {
      offsetRef.current += halfWidth;
    } else if (offsetRef.current >= 0) {
      offsetRef.current -= halfWidth;
    }

    track.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
  });

  const repeated = [...items, ...items];

  return (
    <div
      aria-hidden="true"
      className={cn(
        'relative w-full overflow-hidden border-y border-[#f0ede6]/12 bg-[#0a0b0c]/85 py-3.5',
        className
      )}
    >
      <div
        ref={trackRef}
        className="flex w-max shrink-0 items-center gap-10 will-change-transform"
      >
        {repeated.map((item, index) => (
          <span
            key={`${item}-${index}`}
            className="flex items-center gap-10 font-mono text-xs tracking-[0.2em] text-[#8a8984] uppercase sm:text-sm"
          >
            <span className="text-[#f0ede6]/90">{item}</span>
            <span className="inline-block h-1.5 w-1.5 bg-[#ff4d00]" />
          </span>
        ))}
      </div>
    </div>
  );
}
