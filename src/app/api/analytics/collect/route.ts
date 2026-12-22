import { NextResponse, type NextRequest } from 'next/server';
import { detectDeviceClass, isLikelyBot } from '@/lib/analytics/bot-filter';
import { extractGeoFromHeaders, normalizeReferrerDomain } from '@/lib/analytics/geo';
import { checkAnalyticsRateLimit } from '@/lib/analytics/rate-limit';
import { getAnalyticsMode, getAnalyticsRepository } from '@/lib/analytics/repository';
import { computeDailyVisitorHash, getUtcDateKey } from '@/lib/analytics/visitor-hash';
import { isSameOriginRequest } from '@/lib/chat/guest-session';
import { analyticsCollectSchema } from '@/lib/validations';

const MAX_BODY_BYTES = 4096;

async function readBodyWithinLimit(
  request: NextRequest,
  maxBytes: number
): Promise<{ tooLarge: boolean; text: string }> {
  if (!request.body) {
    return { tooLarge: false, text: '' };
  }
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel().catch(() => {});
        return { tooLarge: true, text: '' };
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const combined = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return {
    tooLarge: false,
    text: new TextDecoder('utf-8', { fatal: false }).decode(combined),
  };
}

function emptyNoStore(status: number): NextResponse {
  return new NextResponse(null, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  });
}

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return emptyNoStore(403);
  }

  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader !== null) {
    const contentLength = Number(contentLengthHeader);
    if (!Number.isFinite(contentLength) || contentLength < 0) {
      return emptyNoStore(400);
    }
    if (contentLength > MAX_BODY_BYTES) {
      return emptyNoStore(413);
    }
  }

  const userAgent = request.headers.get('user-agent');
  if (isLikelyBot(userAgent)) {
    return emptyNoStore(204);
  }

  if (!checkAnalyticsRateLimit(request.headers)) {
    return emptyNoStore(429);
  }

  let rawBody: string;
  try {
    const readResult = await readBodyWithinLimit(request, MAX_BODY_BYTES);
    if (readResult.tooLarge) {
      return emptyNoStore(413);
    }
    rawBody = readResult.text;
  } catch {
    return emptyNoStore(400);
  }

  if (!rawBody) {
    return emptyNoStore(400);
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawBody);
  } catch {
    return emptyNoStore(400);
  }

  const parsed = analyticsCollectSchema.safeParse(parsedJson);
  if (!parsed.success) {
    return emptyNoStore(400);
  }

  try {
    const repo = getAnalyticsRepository();
    const dateUtc = getUtcDateKey();
    const isDemoLocal = getAnalyticsMode() === 'demo';
    const data = parsed.data;

    if (data.kind === 'pageview') {
      const deviceClass = detectDeviceClass(userAgent);
      const geo = extractGeoFromHeaders(request.headers, isDemoLocal);
      const ownHost =
        request.headers.get('x-forwarded-host')?.split(',')[0] ??
        request.headers.get('host') ??
        request.nextUrl.host;
      const referrerDomain = normalizeReferrerDomain(data.referrer, ownHost);
      const dailyHash = computeDailyVisitorHash(
        request.headers,
        deviceClass,
        dateUtc
      );

      await repo.recordPageview({
        dateUtc,
        entityType: data.entityType,
        entitySlug: data.entitySlug,
        locale: data.locale,
        dailyHash,
        deviceClass,
        geo,
        referrerDomain,
      });
    } else {
      await repo.recordEngagement({
        dateUtc,
        entityType: data.entityType,
        entitySlug: data.entitySlug,
        locale: data.locale,
        durationSec: data.durationSec,
        milestones: data.milestones,
      });
    }

    return emptyNoStore(204);
  } catch {
    return emptyNoStore(503);
  }
}
