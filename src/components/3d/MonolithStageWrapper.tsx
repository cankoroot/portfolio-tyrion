'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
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

interface MonolithErrorBoundaryState {
  hasError: boolean;
}

class MonolithErrorBoundary extends React.Component<
  { children: React.ReactNode },
  MonolithErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): MonolithErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <MonolithFallback />;
    }
    return this.props.children;
  }
}

export function MonolithStageWrapper() {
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
    return <MonolithFallback />;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-screen w-screen"
    >
      <MonolithErrorBoundary>
        <MonolithStage
          isDesktop={isDesktop}
          reducedMotion={reducedMotion}
          onContextLost={handleContextLost}
        />
      </MonolithErrorBoundary>
    </div>
  );
}
