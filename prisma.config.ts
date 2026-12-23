import { existsSync } from 'node:fs';
import { defineConfig } from 'prisma/config';

for (const envFile of ['.env.local', '.env']) {
  if (existsSync(envFile)) {
    process.loadEnvFile(envFile);
  }
}

const POSTGRES_URL_PATTERN = /^postgres(?:ql)?:\/\//i;

function pickPostgresUrl(...candidates: Array<string | undefined>): string {
  for (const raw of candidates) {
    const url = raw?.trim();
    if (url && POSTGRES_URL_PATTERN.test(url)) {
      return url;
    }
  }
  return 'postgresql://placeholder:placeholder@localhost:5432/placeholder';
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: pickPostgresUrl(
      process.env.POSTGRES_URL_NON_POOLING,
      process.env.DIRECT_URL,
      process.env.POSTGRES_PRISMA_URL,
      process.env.DATABASE_URL
    ),
  },
});