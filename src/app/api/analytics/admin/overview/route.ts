import { NextResponse, type NextRequest } from 'next/server';
import { getAdminAuthContext } from '@/lib/admin-auth';
import { getAnalyticsRepository } from '@/lib/analytics/repository';
import type { AnalyticsRange } from '@/types/analytics';

const VALID_RANGES = new Set<AnalyticsRange>(['24h', '7d', '30d', 'all']);

function noStoreJson(body: unknown, status = 200): NextResponse {
  return NextResponse.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  });
}

export async function GET(request: NextRequest) {
  const auth = await getAdminAuthContext();
  if (!auth.authorized) {
    return noStoreJson({ error: auth.reason ?? 'Unauthorized.' }, 401);
  }

  const rangeParam = request.nextUrl.searchParams.get('range');
  const rawRange = (rangeParam ?? '30d').toLowerCase();
  if (rangeParam !== null && !VALID_RANGES.has(rawRange as AnalyticsRange)) {
    return noStoreJson({ error: 'Invalid range parameter.' }, 400);
  }
  const range: AnalyticsRange = rawRange as AnalyticsRange;

  try {
    const repo = getAnalyticsRepository();
    const overview = await repo.getOverview(range);
    return noStoreJson(overview);
  } catch {
    return noStoreJson({ error: 'Could not load analytics overview.' }, 503);
  }
}
