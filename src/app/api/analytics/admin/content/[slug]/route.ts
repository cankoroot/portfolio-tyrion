import { NextResponse, type NextRequest } from 'next/server';
import { getAdminAuthContext } from '@/lib/admin-auth';
import { getAnalyticsRepository } from '@/lib/analytics/repository';
import type { AnalyticsEntityType, AnalyticsRange } from '@/types/analytics';

const VALID_RANGES = new Set<AnalyticsRange>(['24h', '7d', '30d', 'all']);
const VALID_TYPES = new Set<AnalyticsEntityType>(['POST', 'PROJECT', 'PAGE']);
const SAFE_SLUG_PATTERN = /^[a-z0-9][a-z0-9_-]{0,159}$/i;

function noStoreJson(body: unknown, status = 200): NextResponse {
  return NextResponse.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  });
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const auth = await getAdminAuthContext();
  if (!auth.authorized) {
    return noStoreJson({ error: auth.reason ?? 'Unauthorized.' }, 401);
  }

  const { slug } = await context.params;
  let decodedSlug: string;
  try {
    decodedSlug = decodeURIComponent(slug).trim();
  } catch {
    return noStoreJson({ error: 'Invalid content slug.' }, 400);
  }
  if (!SAFE_SLUG_PATTERN.test(decodedSlug)) {
    return noStoreJson({ error: 'Invalid content slug.' }, 400);
  }

  const typeParam = request.nextUrl.searchParams.get('type');
  const rawType = (typeParam ?? 'POST').toUpperCase();
  if (typeParam !== null && !VALID_TYPES.has(rawType as AnalyticsEntityType)) {
    return noStoreJson({ error: 'Invalid entity type parameter.' }, 400);
  }
  const entityType: AnalyticsEntityType = rawType as AnalyticsEntityType;

  const rangeParam = request.nextUrl.searchParams.get('range');
  const rawRange = (rangeParam ?? '30d').toLowerCase();
  if (rangeParam !== null && !VALID_RANGES.has(rawRange as AnalyticsRange)) {
    return noStoreJson({ error: 'Invalid range parameter.' }, 400);
  }
  const range: AnalyticsRange = rawRange as AnalyticsRange;

  try {
    const repo = getAnalyticsRepository();
    const detail = await repo.getContentDetail(entityType, decodedSlug, range);
    return noStoreJson(detail);
  } catch {
    return noStoreJson({ error: 'Could not load content analytics.' }, 503);
  }
}
