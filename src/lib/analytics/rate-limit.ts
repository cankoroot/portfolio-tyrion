import 'server-only';
import { createHmac, randomBytes } from 'node:crypto';
import { extractClientIpInMemory } from '@/lib/analytics/visitor-hash';

const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS = 120;
const UNKNOWN_MAX_REQUESTS = 240;
const MAX_ENTRIES = 1000;

const globalForAnalyticsRL = globalThis as unknown as {
  __cankorootAnalyticsRLSalt?: string;
  __cankorootAnalyticsRLStore?: Map<string, number[]>;
};

function getSalt(): string {
  const configured = process.env.ANALYTICS_DAILY_SALT?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  if (!globalForAnalyticsRL.__cankorootAnalyticsRLSalt) {
    globalForAnalyticsRL.__cankorootAnalyticsRLSalt =
      randomBytes(32).toString('hex');
  }
  return globalForAnalyticsRL.__cankorootAnalyticsRLSalt;
}

function getStore(): Map<string, number[]> {
  if (!globalForAnalyticsRL.__cankorootAnalyticsRLStore) {
    globalForAnalyticsRL.__cankorootAnalyticsRLStore = new Map();
  }
  return globalForAnalyticsRL.__cankorootAnalyticsRLStore;
}

export function checkAnalyticsRateLimit(headers: Headers): boolean {
  const store = getStore();
  const now = Date.now();
  const ip = extractClientIpInMemory(headers);
  const max = ip === 'unknown' ? UNKNOWN_MAX_REQUESTS : MAX_REQUESTS;
  const key = createHmac('sha256', getSalt()).update(`collect:${ip}`).digest('hex');

  for (const [entryKey, list] of store.entries()) {
    const active = list.filter((ts) => now - ts < WINDOW_MS);
    if (active.length === 0) {
      store.delete(entryKey);
    } else if (active.length !== list.length) {
      store.set(entryKey, active);
    }
  }

  if (store.size >= MAX_ENTRIES) {
    const target = MAX_ENTRIES - 1;
    for (const [entryKey, list] of store.entries()) {
      if (store.size <= target) break;
      if (list.length < MAX_REQUESTS) {
        store.delete(entryKey);
      }
    }
    for (const entryKey of store.keys()) {
      if (store.size <= target) break;
      store.delete(entryKey);
    }
  }

  const history = (store.get(key) ?? []).filter((ts) => now - ts < WINDOW_MS);
  if (history.length >= max) {
    store.delete(key);
    store.set(key, history);
    return false;
  }

  history.push(now);
  store.delete(key);
  store.set(key, history);
  return true;
}
