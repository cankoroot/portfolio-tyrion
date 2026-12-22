import 'server-only';
import { createHmac, randomBytes } from 'node:crypto';
import { isIP } from 'node:net';
import type { DeviceClass } from '@/types/analytics';

const globalForAnalyticsSalt = globalThis as unknown as {
  __cankorootAnalyticsFallbackSalt?: string;
};

function getAnalyticsSalt(): string {
  const configured = process.env.ANALYTICS_DAILY_SALT?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  if (!globalForAnalyticsSalt.__cankorootAnalyticsFallbackSalt) {
    globalForAnalyticsSalt.__cankorootAnalyticsFallbackSalt =
      randomBytes(32).toString('hex');
  }
  return globalForAnalyticsSalt.__cankorootAnalyticsFallbackSalt;
}

function normalizeIp(candidate: string | null | undefined): string | null {
  if (!candidate) return null;
  let cleaned = candidate.trim().toLowerCase();
  if (!cleaned || cleaned.length > 64) return null;
  if (cleaned.startsWith('::ffff:')) {
    cleaned = cleaned.slice('::ffff:'.length);
  }
  return isIP(cleaned) !== 0 ? cleaned : null;
}

export function extractClientIpInMemory(hdrs: Headers): string {
  for (const name of ['x-vercel-forwarded-for', 'cf-connecting-ip', 'x-real-ip']) {
    const raw = hdrs.get(name);
    if (raw) {
      const valid = normalizeIp(raw.split(',')[0]);
      if (valid) return valid;
    }
  }
  const forwarded = hdrs.get('x-forwarded-for');
  if (forwarded) {
    for (const part of forwarded.split(',')) {
      const valid = normalizeIp(part);
      if (valid) return valid;
    }
  }
  return 'unknown';
}

export function getUtcDateKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function computeDailyVisitorHash(
  headers: Headers,
  deviceClass: DeviceClass,
  dateUtc: string
): string {
  const ip = extractClientIpInMemory(headers);
  const dailyKey = createHmac('sha256', getAnalyticsSalt())
    .update(`key:${dateUtc}`)
    .digest();

  return createHmac('sha256', dailyKey)
    .update(`${ip}|${deviceClass}`)
    .digest('hex');
}
