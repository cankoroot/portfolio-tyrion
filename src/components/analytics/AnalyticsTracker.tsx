'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import type {
  AnalyticsCollectInput,
  AnalyticsEntityType,
  AnalyticsMilestones,
} from '@/types/analytics';

const COLLECT_ENDPOINT = '/api/analytics/collect';
const PAGEVIEW_DELAY_MS = 1200;
const MAX_DURATION_SEC = 1800;
const MIN_ENGAGEMENT_DURATION_SEC = 2;
const SAFE_SLUG_SEGMENT_PATTERN = /^[a-z0-9][a-z0-9_-]*$/i;
const SAFE_PAGE_PATH_PATTERN = /^[a-z0-9][a-z0-9/_-]*$/i;

interface TrackTarget {
  entityType: AnalyticsEntityType;
  entitySlug: string;
  locale: 'tr' | 'en';
}

function resolveTrackTarget(pathname: string | null): TrackTarget | null {
  if (!pathname) return null;

  const lower = pathname.toLowerCase();
  if (lower.startsWith('/admin') || lower.startsWith('/api')) {
    return null;
  }

  const localeMatch = /^\/(tr|en)(?:\/(.*))?$/.exec(pathname);
  if (!localeMatch) {
    return null;
  }

  const locale = localeMatch[1] as 'tr' | 'en';
  const rest = (localeMatch[2] ?? '').replace(/\/+$/, '');

  if (rest === '') {
    return { entityType: 'PAGE', entitySlug: '/', locale };
  }

  if (rest.includes('..') || rest.includes('\\')) {
    return null;
  }

  if (rest.toLowerCase().startsWith('admin')) {
    return null;
  }

  if (rest.startsWith('blog/')) {
    const slug = rest.slice('blog/'.length);
    if (slug && !slug.includes('/') && SAFE_SLUG_SEGMENT_PATTERN.test(slug)) {
      return { entityType: 'POST', entitySlug: slug, locale };
    }
    return null;
  }

  if (rest.startsWith('projeler/')) {
    const slug = rest.slice('projeler/'.length);
    if (slug && !slug.includes('/') && SAFE_SLUG_SEGMENT_PATTERN.test(slug)) {
      return { entityType: 'PROJECT', entitySlug: slug, locale };
    }
    return null;
  }

  if (SAFE_PAGE_PATH_PATTERN.test(rest)) {
    return { entityType: 'PAGE', entitySlug: `/${rest}`, locale };
  }

  return null;
}

function computeScrollPercent(): number {
  const doc = document.documentElement;
  const totalHeight = Math.max(doc.scrollHeight, document.body?.scrollHeight ?? 0);
  if (totalHeight <= 0) {
    return 0;
  }
  const reached = window.scrollY + window.innerHeight;
  return Math.max(0, Math.min(100, Math.round((reached / totalHeight) * 100)));
}

function sendPayload(payload: AnalyticsCollectInput, preferBeacon: boolean): void {
  const serialized = JSON.stringify(payload);

  if (
    preferBeacon &&
    typeof navigator !== 'undefined' &&
    typeof navigator.sendBeacon === 'function'
  ) {
    try {
      const blob = new Blob([serialized], { type: 'application/json' });
      if (navigator.sendBeacon(COLLECT_ENDPOINT, blob)) {
        return;
      }
    } catch {
      // Fallback to keepalive fetch below.
    }
  }

  try {
    void fetch(COLLECT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: serialized,
      keepalive: true,
    }).catch(() => {
      // Silent drop by design (no user impact, no console noise).
    });
  } catch {
    // Silent drop by design.
  }
}

export function AnalyticsTracker() {
  const pathname = usePathname();

  useEffect(() => {
    const target = resolveTrackTarget(pathname);
    if (!target) {
      return;
    }

    let pageviewSent = false;
    let engagementSent = false;
    let maxDepthPct = 0;
    const milestones: AnalyticsMilestones = {
      d25: false,
      d50: false,
      d75: false,
      d100: false,
    };

    let accumulatedMs = 0;
    let activeStartMs: number | null =
      document.visibilityState === 'visible' ? Date.now() : null;

    const updateDepth = () => {
      const pct = computeScrollPercent();
      if (pct > maxDepthPct) {
        maxDepthPct = pct;
      }
      if (pct >= 25) milestones.d25 = true;
      if (pct >= 50) milestones.d50 = true;
      if (pct >= 75) milestones.d75 = true;
      if (pct >= 100) milestones.d100 = true;
    };

    const getDurationSec = (): number => {
      const extraMs = activeStartMs !== null ? Math.max(0, Date.now() - activeStartMs) : 0;
      const totalSec = Math.round((accumulatedMs + extraMs) / 1000);
      return Math.max(0, Math.min(MAX_DURATION_SEC, totalSec));
    };

    const flushEngagement = (preferBeacon: boolean) => {
      if (engagementSent) {
        return;
      }

      const durationSec = getDurationSec();
      const hasMilestone =
        milestones.d25 || milestones.d50 || milestones.d75 || milestones.d100;

      if (!pageviewSent && durationSec < MIN_ENGAGEMENT_DURATION_SEC) {
        return;
      }
      if (durationSec < MIN_ENGAGEMENT_DURATION_SEC && !hasMilestone) {
        return;
      }

      engagementSent = true;
      sendPayload(
        {
          kind: 'engagement',
          entityType: target.entityType,
          entitySlug: target.entitySlug,
          locale: target.locale,
          depthReached: maxDepthPct,
          durationSec,
          milestones: { ...milestones },
        },
        preferBeacon
      );
    };

    const pageviewTimer = window.setTimeout(() => {
      if (document.visibilityState !== 'visible' && accumulatedMs === 0) {
        return;
      }
      pageviewSent = true;
      updateDepth();
      const rawReferrer =
        typeof document.referrer === 'string' && document.referrer.length > 0
          ? document.referrer.slice(0, 500)
          : undefined;
      sendPayload(
        {
          kind: 'pageview',
          entityType: target.entityType,
          entitySlug: target.entitySlug,
          locale: target.locale,
          referrer: rawReferrer,
        },
        false
      );
    }, PAGEVIEW_DELAY_MS);

    const handleScroll = () => {
      updateDepth();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        if (activeStartMs !== null) {
          accumulatedMs += Math.max(0, Date.now() - activeStartMs);
          activeStartMs = null;
        }
        flushEngagement(true);
      } else if (document.visibilityState === 'visible') {
        if (activeStartMs === null) {
          activeStartMs = Date.now();
        }
      }
    };

    const handlePageHide = () => {
      if (activeStartMs !== null) {
        accumulatedMs += Math.max(0, Date.now() - activeStartMs);
        activeStartMs = null;
      }
      flushEngagement(true);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      window.clearTimeout(pageviewTimer);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);

      if (activeStartMs !== null) {
        accumulatedMs += Math.max(0, Date.now() - activeStartMs);
        activeStartMs = null;
      }
      flushEngagement(true);
    };
  }, [pathname]);

  return null;
}
