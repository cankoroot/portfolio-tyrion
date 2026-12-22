import 'server-only';
import { createHmac, randomBytes } from 'node:crypto';
import { isIP } from 'node:net';

export type ChatRateLimitBucket =
  | 'session_create'
  | 'message_send'
  | 'file_upload'
  | 'read_mark'
  | 'admin_login';

interface BucketConfig {
  windowMs: number;
  maxRequests: number;
  unknownMaxRequests: number;
}

const BUCKET_CONFIGS: Record<ChatRateLimitBucket, BucketConfig> = {
  session_create: { windowMs: 15 * 60 * 1000, maxRequests: 10, unknownMaxRequests: 30 },
  message_send: { windowMs: 60 * 1000, maxRequests: 45, unknownMaxRequests: 120 },
  file_upload: { windowMs: 10 * 60 * 1000, maxRequests: 10, unknownMaxRequests: 30 },
  read_mark: { windowMs: 60 * 1000, maxRequests: 90, unknownMaxRequests: 240 },
  admin_login: { windowMs: 15 * 60 * 1000, maxRequests: 8, unknownMaxRequests: 20 },
};

const MAX_ENTRIES_PER_BUCKET = 1000;

const globalForChatRL = globalThis as unknown as {
  __cankorootChatRLSalt?: string;
  __cankorootChatRLStores?: Map<ChatRateLimitBucket, Map<string, number[]>>;
};

function getSalt(): string {
  const configured = process.env.CONTACT_RATE_LIMIT_SALT?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  if (!globalForChatRL.__cankorootChatRLSalt) {
    globalForChatRL.__cankorootChatRLSalt = randomBytes(32).toString('hex');
  }
  return globalForChatRL.__cankorootChatRLSalt;
}

function getBucketStore(bucket: ChatRateLimitBucket): Map<string, number[]> {
  if (!globalForChatRL.__cankorootChatRLStores) {
    globalForChatRL.__cankorootChatRLStores = new Map();
  }
  let store = globalForChatRL.__cankorootChatRLStores.get(bucket);
  if (!store) {
    store = new Map();
    globalForChatRL.__cankorootChatRLStores.set(bucket, store);
  }
  return store;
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

function extractClientIp(hdrs: Headers): string {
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

export function checkChatRateLimit(
  hdrs: Headers,
  bucket: ChatRateLimitBucket,
  extraScope?: string
): boolean {
  const cfg = BUCKET_CONFIGS[bucket];
  const store = getBucketStore(bucket);
  const now = Date.now();
  const ip = extractClientIp(hdrs);
  const max = ip === 'unknown' ? cfg.unknownMaxRequests : cfg.maxRequests;

  const keyMaterial = extraScope ? `${bucket}:${ip}:${extraScope}` : `${bucket}:${ip}`;
  const hashedKey = createHmac('sha256', getSalt()).update(keyMaterial).digest('hex');

  for (const [k, list] of store.entries()) {
    const active = list.filter((ts) => now - ts < cfg.windowMs);
    if (active.length === 0) {
      store.delete(k);
    } else if (active.length !== list.length) {
      store.set(k, active);
    }
  }

  if (store.size >= MAX_ENTRIES_PER_BUCKET) {
    const target = MAX_ENTRIES_PER_BUCKET - 1;
    for (const [k, list] of store.entries()) {
      if (store.size <= target) break;
      if (list.length < cfg.maxRequests) {
        store.delete(k);
      }
    }
    for (const k of store.keys()) {
      if (store.size <= target) break;
      store.delete(k);
    }
  }

  const history = (store.get(hashedKey) ?? []).filter((ts) => now - ts < cfg.windowMs);
  if (history.length >= max) {
    // Refresh insertion order (LRU) so actively blocked keys stay pinned.
    store.delete(hashedKey);
    store.set(hashedKey, history);
    return false;
  }

  history.push(now);
  store.delete(hashedKey);
  store.set(hashedKey, history);
  return true;
}
