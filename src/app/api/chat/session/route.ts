import { randomInt } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import {
  clearGuestCookie,
  generateGuestToken,
  generateRealtimeSecret,
  hashGuestToken,
  isSameOriginRequest,
  readGuestCookie,
  setGuestCookie,
  verifyGuestTokenHash,
} from '@/lib/chat/guest-session';
import { checkChatRateLimit } from '@/lib/chat/rate-limit';
import { emitAdminInboxPing } from '@/lib/chat/realtime-emit';
import { getChatMode, getChatRepository } from '@/lib/chat/repository';
import { SITE_CONFIG } from '@/lib/site-config';
import { startChatSessionSchema } from '@/lib/validations';
import { z } from 'zod';

const RETENTION_MS = 365 * 24 * 60 * 60 * 1000;

function noStoreJson(body: unknown, status = 200): NextResponse {
  return NextResponse.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  });
}

export async function GET() {
  try {
    const mode = getChatMode();
    const token = await readGuestCookie();
    if (!token) {
      return noStoreJson({ session: null, mode });
    }

    const repo = getChatRepository();
    const tokenHash = hashGuestToken(token);
    const found = await repo.getSessionByTokenHash(tokenHash);

    if (!found || !verifyGuestTokenHash(token, found.visitorTokenHash)) {
      const response = noStoreJson({ session: null, mode });
      clearGuestCookie(response);
      return response;
    }

    return noStoreJson({ session: found.session, mode });
  } catch {
    return noStoreJson({ error: 'Chat service is unavailable.' }, 503);
  }
}

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return noStoreJson({ error: 'Cross-origin request rejected.' }, 403);
  }
  const contentLength = Number(request.headers.get('content-length') ?? '0');
  if (Number.isFinite(contentLength) && contentLength > 32 * 1024) {
    return noStoreJson({ error: 'Payload too large.' }, 413);
  }
  if (!checkChatRateLimit(request.headers, 'session_create')) {
    return noStoreJson({ error: 'Too many requests. Please wait.' }, 429);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return noStoreJson({ error: 'Invalid JSON payload.' }, 400);
  }

  const parsed = startChatSessionSchema.safeParse(body);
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
    const repo = getChatRepository();
    const mode = getChatMode();
    const rawToken = generateGuestToken();
    const tokenHash = hashGuestToken(rawToken);
    const realtimeSecret = generateRealtimeSecret();
    const aliasNum = randomInt(1000, 10000);
    const fallbackName =
      parsed.data.locale === 'en'
        ? `Visitor #${aliasNum}`
        : `Ziyaretçi #${aliasNum}`;
    const visitorName = parsed.data.visitorName || fallbackName;
    const now = new Date();

    const session = await repo.createSession({
      visitorName,
      visitorTokenHash: tokenHash,
      realtimeSecret,
      kvkkNoticeAck: true,
      kvkkAckAt: now,
      policyVersion: SITE_CONFIG.policyVersion,
      expiresAt: new Date(now.getTime() + RETENTION_MS),
      initialMessage: parsed.data.initialMessage || null,
    });

    await emitAdminInboxPing(session.id, 'new_session');

    const response = noStoreJson({ session, mode }, 201);
    setGuestCookie(response, rawToken);
    return response;
  } catch {
    return noStoreJson({ error: 'Could not start chat session.' }, 503);
  }
}

export async function DELETE(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return noStoreJson({ error: 'Cross-origin request rejected.' }, 403);
  }
  const response = noStoreJson({ ok: true });
  clearGuestCookie(response);
  return response;
}
