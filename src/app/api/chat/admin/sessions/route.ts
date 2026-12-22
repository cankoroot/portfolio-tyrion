import { NextResponse, type NextRequest } from 'next/server';
import { getAdminAuthContext } from '@/lib/admin-auth';
import { getChatMode, getChatRepository } from '@/lib/chat/repository';
import type { ChatSessionStatus } from '@/types/chat';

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

  const statusParam = request.nextUrl.searchParams.get('status')?.toUpperCase();
  const statusFilter: ChatSessionStatus | undefined =
    statusParam === 'OPEN' || statusParam === 'ARCHIVED'
      ? statusParam
      : undefined;

  try {
    const repo = getChatRepository();
    const sessions = await repo.listSessionsWithUnread(statusFilter);
    return noStoreJson({
      sessions,
      mode: getChatMode(),
      authMode: auth.mode,
      adminEmail: auth.email,
    });
  } catch {
    return noStoreJson({ error: 'Could not load chat sessions.' }, 503);
  }
}
