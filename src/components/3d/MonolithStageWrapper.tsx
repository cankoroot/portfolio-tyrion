'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { CanvasErrorBoundary } from '@/components/ui/CanvasErrorBoundary';
import { cn } from '@/lib/utils';
import { MonolithFallback } from './MonolithFallback';

const MonolithStage = dynamic(() => import('./MonolithStage'), {
  ssr: false,
  loading: () => <MonolithFallback />,
});

let cachedWebGLSupport: boolean | null = null;

function checkWebGLSupport(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  if (cachedWebGLSupport !== null) {
    return cachedWebGLSupport;
  }
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    cachedWebGLSupport = Boolean(gl);
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    cachedWebGLSupport = false;
  }
  return cachedWebGLSupport;
}

function subscribeMedia(callback: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }
  const mqDesktop = window.matchMedia('(min-width: 768px)');
  const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  mqDesktop.addEventListener('change', callback);
  mqMotion.addEventListener('change', callback);
  return () => {
    mqDesktop.removeEventListener('change', callback);
    mqMotion.removeEventListener('change', callback);
  };
}

export function MonolithStageWrapper() {
  const pathname = usePathname();
  const isHome = pathname === '/' || pathname === '/tr' || pathname === '/en';
  const [contextLost, setContextLost] = React.useState(false);

  const webglReady = React.useSyncExternalStore(
    subscribeMedia,
    checkWebGLSupport,
    () => false
  );
  const isDesktop = React.useSyncExternalStore(
    subscribeMedia,
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(min-width: 768px)').matches,
    () => true
  );
  const reducedMotion = React.useSyncExternalStore(
    subscribeMedia,
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => false
  );

  const handleContextLost = React.useCallback(() => {
    setContextLost(true);
  }, []);

  if (!webglReady || contextLost) {
    return isHome ? <MonolithFallback /> : null;
  }

  return (
    <div
      aria-hidden="true"
      className={cn(
        'no-print pointer-events-none fixed inset-0 z-0 h-screen w-screen transition-opacity duration-300',
        isHome ? 'opacity-100 visible' : 'opacity-0 invisible'
      )}
    >
      <CanvasErrorBoundary fallback={<MonolithFallback />}>
        <MonolithStage
          isDesktop={isDesktop}
          reducedMotion={reducedMotion}
          active={isHome}
          onContextLost={handleContextLost}
        />
      </CanvasErrorBoundary>
    </div>
  );
}
