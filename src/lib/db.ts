import 'server-only';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import { PrismaClient } from '@/generated/prisma/client';

const globalForPrisma = globalThis as unknown as {
  __cankorootPrisma?: PrismaClient;
  __cankorootPool?: pg.Pool;
};

export function hasDatabaseUrl(): boolean {
  const url = process.env.DATABASE_URL?.trim();
  return Boolean(url && !url.includes('placeholder:placeholder@localhost'));
}

export function getPrismaClient(): PrismaClient | null {
  if (!hasDatabaseUrl()) {
    return null;
  }

  if (globalForPrisma.__cankorootPrisma) {
    return globalForPrisma.__cankorootPrisma;
  }

const connectionString = (process.env.POSTGRES_PRISMA_URL ??
  process.env.DATABASE_URL) as string;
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
