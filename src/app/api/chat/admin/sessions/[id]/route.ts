import { NextResponse, type NextRequest } from 'next/server';
import { getAdminAuthContext } from '@/lib/admin-auth';
import { isSameOriginRequest } from '@/lib/chat/guest-session';
import {
  emitAdminInboxPing,
  emitSessionChatEvent,
} from '@/lib/chat/realtime-emit';
import { getChatRepository } from '@/lib/chat/repository';
import {
  CHAT_ATTACHMENTS_BUCKET,
  getSupabaseServiceClient,
  isSupabaseStorageConfigured,
} from '@/lib/supabase-server';
import { updateSessionStatusSchema } from '@/lib/validations';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function noStoreJson(body: unknown, status = 200): NextResponse {
  return NextResponse.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  });
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await getAdminAuthContext();
  if (!auth.authorized) {
    return noStoreJson({ error: auth.reason ?? 'Unauthorized.' }, 401);
  }

  const { id } = await context.params;
  if (!UUID_PATTERN.test(id)) {
    return noStoreJson({ error: 'Invalid session ID.' }, 400);
  }

  try {
    const repo = getChatRepository();
    const found = await repo.getSessionById(id);
    if (!found) {
      return noStoreJson({ error: 'Session not found.' }, 404);
    }

    return noStoreJson({ session: found.session });
  } catch {
    return noStoreJson({ error: 'Could not load session.' }, 503);
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSameOriginRequest(request)) {
    return noStoreJson({ error: 'Cross-origin request rejected.' }, 403);
  }
  const auth = await getAdminAuthContext();
  if (!auth.authorized) {
    return noStoreJson({ error: auth.reason ?? 'Unauthorized.' }, 401);
  }

  const { id } = await context.params;
  if (!UUID_PATTERN.test(id)) {
    return noStoreJson({ error: 'Invalid session ID.' }, 400);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return noStoreJson({ error: 'Invalid JSON payload.' }, 400);
  }

  const parsed = updateSessionStatusSchema.safeParse(body);
  if (!parsed.success) {
    return noStoreJson({ error: 'Invalid status value.' }, 400);
  }

  try {
    const repo = getChatRepository();
    const updated = await repo.updateSessionStatus(id, parsed.data.status);
    if (!updated) {
      return noStoreJson({ error: 'Session not found.' }, 404);
    }

    await Promise.all([
      emitSessionChatEvent(id, updated.realtimeSecret, {
        type: 'session_status',
        payload: {
          sessionId: id,
          status: parsed.data.status,
        },
      }),
      emitAdminInboxPing(id, 'session_status'),
    ]);

    return noStoreJson({ session: updated.session });
  } catch {
    return noStoreJson({ error: 'Could not update session status.' }, 503);
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSameOriginRequest(request)) {
    return noStoreJson({ error: 'Cross-origin request rejected.' }, 403);
  }
  const auth = await getAdminAuthContext();
  if (!auth.authorized) {
    return noStoreJson({ error: auth.reason ?? 'Unauthorized.' }, 401);
  }

  const { id } = await context.params;
  if (!UUID_PATTERN.test(id)) {
    return noStoreJson({ error: 'Invalid session ID.' }, 400);
  }

  try {
    const repo = getChatRepository();
    const existing = await repo.getSessionById(id);
    if (!existing) {
      return noStoreJson({ error: 'Session not found.' }, 404);
    }

    // KVKK hard-delete: remove all attachment objects from private Storage FIRST.
    const rawAttachmentPaths = await repo.listSessionAttachmentPaths(id);
    const attachmentPaths = rawAttachmentPaths.filter(
      (p) => p.startsWith(`${id}/`) && !p.includes('..') && !p.includes('\\')
    );
    if (attachmentPaths.length > 0) {
      if (isSupabaseStorageConfigured()) {
        const supabase = getSupabaseServiceClient();
        if (!supabase) {
          return noStoreJson({ error: 'Storage client unavailable.' }, 503);
        }
        const { error: removeError } = await supabase.storage
          .from(CHAT_ATTACHMENTS_BUCKET)
          .remove(attachmentPaths);
        if (removeError) {
          return noStoreJson({ error: 'Could not remove session attachments.' }, 502);
        }
      } else if (process.env.NODE_ENV === 'production') {
        return noStoreJson({ error: 'Storage unavailable for attachment purge.' }, 503);
      }
    }

    const deletion = await repo.deleteSessionHard(id);
    if (!deletion.deleted) {
      return noStoreJson({ error: 'Session not found.' }, 404);
    }

    if (deletion.realtimeSecret) {
      await emitSessionChatEvent(id, deletion.realtimeSecret, {
        type: 'session_deleted',
        payload: { sessionId: id },
      });
    }
    await emitAdminInboxPing(id, 'session_deleted');

    return noStoreJson({ ok: true, deletedAttachments: attachmentPaths.length });
  } catch {
    return noStoreJson({ error: 'Could not delete session.' }, 503);
  }
}
