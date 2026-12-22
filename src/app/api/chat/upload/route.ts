import { randomUUID } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { getAdminAuthContext } from '@/lib/admin-auth';
import { MAX_CHAT_FILE_BYTES, validateChatUpload } from '@/lib/chat/file-validation';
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
import {
  deleteDemoFile,
  getChatRepository,
  saveDemoFile,
} from '@/lib/chat/repository';
import {
  CHAT_ATTACHMENTS_BUCKET,
  getSupabaseServiceClient,
  isSupabaseStorageConfigured,
} from '@/lib/supabase-server';
import type { ChatSender } from '@/types/chat';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MULTILINE_CONTROL_PATTERN = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;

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
  if (
    Number.isFinite(contentLength) &&
    contentLength > MAX_CHAT_FILE_BYTES + 256 * 1024
  ) {
    return noStoreJson({ error: 'Upload payload exceeds the 10 MB limit.' }, 413);
  }

  // Reject completely unauthenticated uploads BEFORE parsing multipart/form-data into memory.
  const precheckToken = await readGuestCookie();
  if (!precheckToken) {
    const precheckAuth = await getAdminAuthContext();
    if (!precheckAuth.authorized) {
      return noStoreJson({ error: 'Active chat session required.' }, 401);
    }
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return noStoreJson({ error: 'Expected multipart/form-data.' }, 400);
  }

  const fileEntry = formData.get('file');
  if (!(fileEntry instanceof File)) {
    return noStoreJson({ error: 'Missing file upload.' }, 400);
  }

  const asAdminRaw = formData.get('asAdmin');
  const asAdmin = asAdminRaw === 'true' || asAdminRaw === '1';
  const sessionIdEntry = formData.get('sessionId');
  const sessionIdRaw = typeof sessionIdEntry === 'string' ? sessionIdEntry.trim() : '';
  const contentEntry = formData.get('content');
  const contentRaw = (typeof contentEntry === 'string' ? contentEntry : '')
    .replace(/\r\n?/g, '\n')
    .trim();

  if (contentRaw.length > 2000 || MULTILINE_CONTROL_PATTERN.test(contentRaw)) {
    return noStoreJson({ error: 'Invalid optional message caption.' }, 400);
  }

  try {
    const repo = getChatRepository();
    let targetSessionId: string;
    let sender: ChatSender;

    if (asAdmin || sessionIdRaw) {
      const auth = await getAdminAuthContext();
      if (!auth.authorized) {
        return noStoreJson({ error: 'Unauthorized.' }, 401);
      }
      if (!UUID_PATTERN.test(sessionIdRaw)) {
        return noStoreJson({ error: 'Invalid sessionId.' }, 400);
      }
      if (!checkChatRateLimit(request.headers, 'file_upload', `admin:${sessionIdRaw}`)) {
        return noStoreJson({ error: 'Upload rate limit exceeded.' }, 429);
      }
      const found = await repo.getSessionById(sessionIdRaw);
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
      const found = await repo.getSessionByTokenHash(hashGuestToken(token));
      if (!found || !verifyGuestTokenHash(token, found.visitorTokenHash)) {
        return noStoreJson({ error: 'Invalid chat session.' }, 401);
      }
      if (found.session.status === 'ARCHIVED') {
        return noStoreJson({ error: 'This conversation is archived.' }, 403);
      }
      if (!checkChatRateLimit(request.headers, 'file_upload', found.session.id)) {
        return noStoreJson({ error: 'Upload rate limit exceeded.' }, 429);
      }
      targetSessionId = found.session.id;
      sender = 'VISITOR';
    }

    const validation = await validateChatUpload(fileEntry);
    if (!validation.ok) {
      return noStoreJson({ error: validation.error }, validation.status);
    }

    const { file } = validation;
    const storagePath = `${targetSessionId}/${randomUUID()}.${file.safeExt}`;
    let storedInSupabase = false;

    if (isSupabaseStorageConfigured()) {
      const supabase = getSupabaseServiceClient();
      if (!supabase) {
        return noStoreJson({ error: 'Storage client unavailable.' }, 503);
      }
      const { error: uploadError } = await supabase.storage
        .from(CHAT_ATTACHMENTS_BUCKET)
        .upload(storagePath, file.bytes, {
          contentType: file.mime,
          upsert: false,
        });

      if (uploadError) {
        return noStoreJson({ error: 'Failed to store attachment.' }, 502);
      }
      storedInSupabase = true;
    } else if (process.env.NODE_ENV !== 'production') {
      const saved = saveDemoFile(storagePath, {
        bytes: file.bytes,
        mime: file.mime,
        name: file.displayName,
      });
      if (!saved.ok) {
        return noStoreJson({ error: saved.error }, 507);
      }
    } else {
      return noStoreJson(
        { error: 'Attachment storage is not configured in production.' },
        503
      );
    }

    try {
      const { message, realtimeSecret } = await repo.createMessage({
        sessionId: targetSessionId,
        sender,
        content: contentRaw || null,
        attachmentPath: storagePath,
        attachmentName: file.displayName,
        attachmentType: file.mime,
        attachmentSize: file.size,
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
      // Roll back orphaned attachment object if DB persistence failed.
      if (storedInSupabase) {
        const supabase = getSupabaseServiceClient();
        await supabase?.storage
          .from(CHAT_ATTACHMENTS_BUCKET)
          .remove([storagePath]);
      } else {
        deleteDemoFile(storagePath);
      }
      return noStoreJson({ error: 'Could not persist attachment message.' }, 500);
    }
  } catch {
    return noStoreJson({ error: 'Upload failed.' }, 503);
  }
}
