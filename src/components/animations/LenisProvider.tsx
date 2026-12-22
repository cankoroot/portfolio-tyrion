'use client';

import * as React from 'react';
import { ReactLenis, useLenis } from 'lenis/react';
import { webglBridge } from '@/lib/webgl-bridge';

function subscribeReducedMotion(callback: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function LenisScrollBridge() {
  useLenis(({ progress, velocity, direction }) => {
    webglBridge.scrollProgress = Number.isFinite(progress) ? progress : 0;
    webglBridge.scrollVelocity = Number.isFinite(velocity) ? velocity : 0;
    webglBridge.scrollDirection = direction < 0 ? -1 : 1;
  });

  return null;
}

export function LenisProvider({ children }: { children: React.ReactNode }) {
  const reducedMotion = React.useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );

  React.useEffect(() => {
    if (!reducedMotion) {
      return;
    }

    let lastY = window.scrollY;
    let lastTime = performance.now();

    const onNativeScroll = () => {
      const now = performance.now();
      const currentY = window.scrollY;
      const max = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const dt = Math.max(8, now - lastTime) / 1000;
      const deltaY = currentY - lastY;

      const rawVelocity = Math.max(-40, Math.min(40, (deltaY / dt) * 0.015));
      const smoothedVelocity = webglBridge.scrollVelocity * 0.5 + rawVelocity * 0.5;

      webglBridge.scrollProgress = Math.min(1, Math.max(0, currentY / max));
      webglBridge.scrollVelocity = Number.isFinite(smoothedVelocity)
        ? smoothedVelocity
        : 0;
      if (Math.abs(deltaY) > 0.5) {
        webglBridge.scrollDirection = deltaY < 0 ? -1 : 1;
      }

      lastY = currentY;
      lastTime = now;
    };

    const maxInit = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    webglBridge.scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxInit));
    webglBridge.scrollVelocity = 0;

    window.addEventListener('scroll', onNativeScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onNativeScroll);
      webglBridge.scrollVelocity = 0;
    };
  }, [reducedMotion]);

  if (reducedMotion) {
    return <>{children}</>;
  }

  return (
    <ReactLenis root options={{ lerp: 0.085, smoothWheel: true }}>
      <LenisScrollBridge />
      {children}
    </ReactLenis>
  );
}
