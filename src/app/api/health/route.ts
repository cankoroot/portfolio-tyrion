import { NextResponse } from 'next/server';
import { getPrismaClient } from '@/lib/db';

export const dynamic = 'force-dynamic';

function jsonHealth(body: Record<string, unknown>, status: number): NextResponse {
  return NextResponse.json(body, {
    status,
    headers: {
      'Cache-Control': 'no-store, max-age=0',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export async function GET() {
  const timestamp = new Date().toISOString();
  const prisma = getPrismaClient();

  if (!prisma) {
    return jsonHealth({ ok: false, db: 'down', timestamp }, 503);
  }

  try {
    await prisma.$queryRaw`SELECT 1`;
    return jsonHealth({ ok: true, db: 'up', timestamp }, 200);
  } catch {
    return jsonHealth({ ok: false, db: 'down', timestamp }, 503);
  }
}
