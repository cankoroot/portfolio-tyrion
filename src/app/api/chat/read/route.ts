import { NextResponse, type NextRequest } from 'next/server';
import { getAdminAuthContext } from '@/lib/admin-auth';
import {
  hashGuestToken,
  isSameOriginRequest,
  readGuestCookie,
  verifyGuestTokenHash,
} from '@/lib/chat/guest-session';
import { checkChatRateLimit } from '@/lib/chat/rate-limit';
import {
  emitAdminInboxPing,
  emitSessionChatEvent,
} from '@/lib/chat/realtime-emit';
import { getChatRepository } from '@/lib/chat/repository';
import { markReadSchema } from '@/lib/validations';
import type { ChatSender } from '@/types/chat';

function noStoreJson(body: unknown, status = 200): NextResponse {
  return NextResponse.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  });
}

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return noStoreJson({ error: 'Cross-origin request rejected.' }, 403);
  }
  const contentLength = Number(request.headers.get('content-length') ?? '0');
  if (Number.isFinite(contentLength) && contentLength > 16 * 1024) {
    return noStoreJson({ error: 'Payload too large.' }, 413);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return noStoreJson({ error: 'Invalid JSON payload.' }, 400);
  }

  const parsed = markReadSchema.safeParse(body);
  if (!parsed.success) {
    return noStoreJson({ error: 'Invalid request body.' }, 400);
  }

  try {
    let reader: ChatSender;
    let repo: ReturnType<typeof getChatRepository>;

    // Authenticate BEFORE initializing repository/DB or rate-limiting by sessionId.
    if (parsed.data.asAdmin) {
      const auth = await getAdminAuthContext();
      if (!auth.authorized) {
        return noStoreJson({ error: 'Unauthorized.' }, 401);
      }
      if (!checkChatRateLimit(request.headers, 'read_mark', `admin:${parsed.data.sessionId}`)) {
        return noStoreJson({ error: 'Too many requests.' }, 429);
      }
      repo = getChatRepository();
      const existing = await repo.getSessionById(parsed.data.sessionId);
      if (!existing) {
        return noStoreJson({ error: 'Session not found.' }, 404);
      }
      reader = 'ADMIN';
    } else {
      const token = await readGuestCookie();
      if (!token) {
        return noStoreJson({ error: 'Unauthorized.' }, 401);
      }
      repo = getChatRepository();
      const found = await repo.getSessionByTokenHash(hashGuestToken(token));
      if (
        !found ||
        !verifyGuestTokenHash(token, found.visitorTokenHash) ||
        found.session.id !== parsed.data.sessionId
      ) {
        return noStoreJson({ error: 'Forbidden.' }, 403);
      }
      if (!checkChatRateLimit(request.headers, 'read_mark', found.session.id)) {
        return noStoreJson({ error: 'Too many requests.' }, 429);
      }
      reader = 'VISITOR';
    }

    const result = await repo.markMessagesRead(parsed.data.sessionId, reader);
    if (result.messageIds.length > 0 && result.realtimeSecret) {
      await Promise.all([
        emitSessionChatEvent(parsed.data.sessionId, result.realtimeSecret, {
          type: 'messages_read',
          payload: {
            sessionId: parsed.data.sessionId,
            reader,
            messageIds: result.messageIds,
            readAt: result.readAt,
          },
        }),
        emitAdminInboxPing(parsed.data.sessionId, 'messages_read'),
      ]);
    }

    return noStoreJson({
      messageIds: result.messageIds,
      readAt: result.readAt,
    });
  } catch {
    return noStoreJson({ error: 'Could not update read status.' }, 503);
  }
}
