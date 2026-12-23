'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { webglBridge } from '@/lib/webgl-bridge';

interface AtmospherePreset {
  bg: string;
  tint: string;
  accent: string;
  rgb: [number, number, number];
}

const ATMOSPHERE_PRESETS: Record<string, AtmospherePreset> = {
  carbon: {
    bg: '#0a0b0c',
    tint: 'rgba(255, 77, 0, 0.04)',
    accent: '#ff4d00',
    rgb: [1.0, 0.302, 0.0],
  },
  engineering: {
    bg: '#090b0d',
    tint: 'rgba(255, 92, 26, 0.05)',
    accent: '#ff5c1a',
    rgb: [1.0, 0.361, 0.102],
  },
  systems: {
    bg: '#0a0b0d',
    tint: 'rgba(240, 237, 230, 0.032)',
    accent: '#ff6b2b',
    rgb: [1.0, 0.42, 0.169],
  },
  writing: {
    bg: '#0c0c0b',
    tint: 'rgba(229, 88, 18, 0.045)',
    accent: '#e55812',
    rgb: [0.898, 0.345, 0.071],
  },
  signal: {
    bg: '#0b0a0a',
    tint: 'rgba(255, 77, 0, 0.06)',
    accent: '#ff4d00',
    rgb: [1.0, 0.302, 0.0],
  },
};

function applyAtmosphere(preset: AtmospherePreset) {
  const root = document.documentElement;
  root.style.setProperty('--atmosphere-bg', preset.bg);
  root.style.setProperty('--atmosphere-tint', preset.tint);
  root.style.setProperty('--atmosphere-accent', preset.accent);
  webglBridge.setAtmosphereRgb(preset.rgb[0], preset.rgb[1], preset.rgb[2]);
}

function clearAtmosphere() {
  const root = document.documentElement;
  root.style.removeProperty('--atmosphere-bg');
  root.style.removeProperty('--atmosphere-tint');
  root.style.removeProperty('--atmosphere-accent');
  webglBridge.setAtmosphereRgb(1.0, 0.302, 0.0);
}

function resolveRouteDefaultKey(pathname: string): string {
  if (pathname.includes('/blog')) return 'writing';
  if (pathname.includes('/projeler')) return 'systems';
  if (pathname.includes('/iletisim')) return 'signal';
  if (pathname.includes('/gunluk')) return 'engineering';
  return 'carbon';
}

export function AtmosphereController() {
  const pathname = usePathname();

  React.useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mqReduced.matches) {
      applyAtmosphere(ATMOSPHERE_PRESETS.carbon);
      return () => {
        clearAtmosphere();
      };
    }

    const defaultKey = resolveRouteDefaultKey(pathname);
    applyAtmosphere(
      Object.hasOwn(ATMOSPHERE_PRESETS, defaultKey)
        ? ATMOSPHERE_PRESETS[defaultKey]
        : ATMOSPHERE_PRESETS.carbon
    );

    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('[data-atmosphere]')
    );
    if (sections.length === 0 || typeof IntersectionObserver === 'undefined') {
      return () => {
        clearAtmosphere();
      };
    }

    const visibility = new Map<Element, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visibility.set(
            entry.target,
            entry.isIntersecting ? entry.intersectionRatio : 0
          );
        }

        let bestEl: Element | null = null;
        let bestRatio = 0;
        for (const [el, ratio] of visibility.entries()) {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestEl = el;
          }
        }

        if (bestEl && bestRatio > 0.15) {
          const rawKey =
            bestEl.getAttribute('data-atmosphere')?.toLowerCase() ?? 'carbon';
          const preset = Object.hasOwn(ATMOSPHERE_PRESETS, rawKey)
            ? ATMOSPHERE_PRESETS[rawKey]
            : ATMOSPHERE_PRESETS.carbon;
          applyAtmosphere(preset);
        }
      },
      {
        threshold: [0, 0.2, 0.4, 0.65],
        rootMargin: '-10% 0px -15% 0px',
      }
    );

    for (const section of sections) {
      observer.observe(section);
    }

    return () => {
      observer.disconnect();
      clearAtmosphere();
    };
  }, [pathname]);

  return null;
}
