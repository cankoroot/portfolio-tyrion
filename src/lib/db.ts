import 'server-only';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import { PrismaClient } from '@/generated/prisma/client';

const globalForPrisma = globalThis as unknown as {
  __cankorootPrisma?: PrismaClient;
  __cankorootPool?: pg.Pool;
};

const POSTGRES_URL_PATTERN = /^postgres(?:ql)?:\/\//i;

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
    new pg.Pool({
      connectionString,
      max: 5,
    });

  const adapter = new PrismaPg(pool);
  const client = new PrismaClient({ adapter });

  if (process.env.NODE_ENV !== 'production') {
    globalForPrisma.__cankorootPool = pool;
    globalForPrisma.__cankorootPrisma = client;
  }

  return client;
}
