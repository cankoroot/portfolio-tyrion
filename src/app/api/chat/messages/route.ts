import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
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
import { sendChatMessageSchema } from '@/lib/validations';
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
  if (Number.isFinite(contentLength) && contentLength > 32 * 1024) {
    return noStoreJson({ error: 'Payload too large.' }, 413);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return noStoreJson({ error: 'Invalid JSON payload.' }, 400);
  }

  const parsed = sendChatMessageSchema.safeParse(body);
  if (!parsed.success) {
    return noStoreJson(
      {
        error: 'Validation failed.',
        fieldErrors: z.flattenError(parsed.error).fieldErrors,
      },
      400
    );
  }

  try {
    let targetSessionId: string;
    let sender: ChatSender;
    let repo: ReturnType<typeof getChatRepository>;

    // Authenticate BEFORE initializing repository/DB and never trust client sender flags.
    if (parsed.data.asAdmin || parsed.data.sessionId) {
      const auth = await getAdminAuthContext();
      if (!auth.authorized) {
        return noStoreJson({ error: 'Unauthorized.' }, 401);
      }
      if (!parsed.data.sessionId) {
        return noStoreJson({ error: 'Missing sessionId for admin reply.' }, 400);
      }
      if (!checkChatRateLimit(request.headers, 'message_send', `admin:${parsed.data.sessionId}`)) {
        return noStoreJson({ error: 'Too many messages. Please slow down.' }, 429);
      }

      repo = getChatRepository();
      const found = await repo.getSessionById(parsed.data.sessionId);
      if (!found) {
        return noStoreJson({ error: 'Chat session not found.' }, 404);
      }

      targetSessionId = found.session.id;
      sender = 'ADMIN';
    } else {
      const token = await readGuestCookie();
      if (!token) {
        return noStoreJson({ error: 'Active chat session required.' }, 401);
      }

      repo = getChatRepository();
      const found = await repo.getSessionByTokenHash(hashGuestToken(token));
      if (!found || !verifyGuestTokenHash(token, found.visitorTokenHash)) {
        return noStoreJson({ error: 'Invalid chat session.' }, 401);
      }
      if (found.session.status === 'ARCHIVED') {
        return noStoreJson({ error: 'This conversation is archived.' }, 403);
      }
      if (!checkChatRateLimit(request.headers, 'message_send', found.session.id)) {
        return noStoreJson({ error: 'Too many messages. Please slow down.' }, 429);
      }

      targetSessionId = found.session.id;
      sender = 'VISITOR';
    }

    const { message, realtimeSecret } = await repo.createMessage({
      sessionId: targetSessionId,
      sender,
      content: parsed.data.content,
    });

    await Promise.all([
      emitSessionChatEvent(targetSessionId, realtimeSecret, {
        type: 'new_message',
        payload: { message },
      }),
      emitAdminInboxPing(targetSessionId, 'new_message'),
    ]);

    return noStoreJson({ message }, 201);
  } catch {
    return noStoreJson({ error: 'Message could not be sent.' }, 503);
  }
}
