import 'server-only';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import { PrismaClient } from '@/generated/prisma/client';

const globalForPrisma = globalThis as unknown as {
  __cankorootPrisma?: PrismaClient;
  __cankorootPool?: pg.Pool;
};

const POSTGRES_URL_PATTERN = /^postgres(?:ql)?:\/\//i;
const POSTGRES_URI_IN_TEXT_PATTERN = /postgres(?:ql)?:\/\/\S+/gi;
const EMAIL_IN_TEXT_PATTERN = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi;
const SECRET_KV_PATTERN =
  /\b(password|passwd|pwd|secret|token|apikey|api_key)\s*([:=])\s*(?:"[^"]*"|'[^']*'|[^\s,;]+)/gi;
const BARE_CRED_PATTERN = /[^\s:/@]+:[^\s/@]+@/g;
const LOG_CONTROL_CHARS = /[\u0000-\u001f\u007f]+/g;
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);

function resolveDatabaseUrl(): string | null {
  const candidates = [
    process.env.POSTGRES_PRISMA_URL,
    process.env.DATABASE_URL,
  ];
  for (const raw of candidates) {
    const url = raw?.trim();
    if (
      url &&
      POSTGRES_URL_PATTERN.test(url) &&
      !url.includes('placeholder:placeholder@localhost')
    ) {
      return url;
    }
  }
  return null;
}

export function buildPgPoolConfig(connectionString: string): pg.PoolConfig {
  const baseConfig: pg.PoolConfig = {
    max: 5,
    connectionTimeoutMillis: 10_000,
    idleTimeoutMillis: 20_000,
  };

  try {
    const parsed = new URL(connectionString);
    const hostname = parsed.hostname.toLowerCase();
    const sslMode = parsed.searchParams.get('sslmode')?.toLowerCase();
    const isLocalhost = LOCAL_HOSTS.has(hostname);
    const requiresSsl =
      !isLocalhost || (Boolean(sslMode) && sslMode !== 'disable');

    if (requiresSsl) {
      parsed.searchParams.delete('sslmode');
      parsed.searchParams.delete('uselibpqcompat');
      return {
        ...baseConfig,
        connectionString: parsed.toString(),
        ssl: { rejectUnauthorized: false },
      };
    }

    return {
      ...baseConfig,
      connectionString: parsed.toString(),
    };
  } catch {
    return {
      ...baseConfig,
      connectionString,
    };
  }
}

export function formatSafeDbError(err: unknown): string {
  const parts: string[] = [];

  if (err && typeof err === 'object') {
    const record = err as { name?: unknown; code?: unknown; message?: unknown };
    if (typeof record.name === 'string' && record.name.trim()) {
      parts.push(record.name.trim());
    }
    if (
      (typeof record.code === 'string' || typeof record.code === 'number') &&
      String(record.code).trim()
    ) {
      parts.push(`code=${String(record.code).trim()}`);
    }
    if (typeof record.message === 'string' && record.message.trim()) {
      parts.push(record.message.trim());
    }
  } else if (typeof err === 'string' && err.trim()) {
    parts.push(err.trim());
  }

  const raw = parts.length > 0 ? parts.join(' | ') : 'Unknown database error';
  const redacted = raw
    .replace(POSTGRES_URI_IN_TEXT_PATTERN, '[REDACTED_URI]')
    .replace(SECRET_KV_PATTERN, '$1$2[REDACTED]')
    .replace(BARE_CRED_PATTERN, '[REDACTED_CRED]@')
    .replace(EMAIL_IN_TEXT_PATTERN, '[REDACTED_EMAIL]')
    .replace(LOG_CONTROL_CHARS, ' ')
    .trim();
  return redacted.length > 240 ? `${redacted.slice(0, 237)}...` : redacted;
}

export function hasDatabaseUrl(): boolean {
  return resolveDatabaseUrl() !== null;
}

export function getPrismaClient(): PrismaClient | null {
  const connectionString = resolveDatabaseUrl();
  if (!connectionString) {
    return null;
  }

  if (globalForPrisma.__cankorootPrisma) {
    return globalForPrisma.__cankorootPrisma;
  }

  const pool =
    globalForPrisma.__cankorootPool ??
    new pg.Pool(buildPgPoolConfig(connectionString));

  const adapter = new PrismaPg(pool);
  const client = new PrismaClient({ adapter });

  if (process.env.NODE_ENV !== 'production') {
    globalForPrisma.__cankorootPool = pool;
    globalForPrisma.__cankorootPrisma = client;
  }

  return client;
}
