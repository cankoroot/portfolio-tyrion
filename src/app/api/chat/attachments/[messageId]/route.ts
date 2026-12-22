import { NextResponse, type NextRequest } from 'next/server';
import { getAdminAuthContext } from '@/lib/admin-auth';
import {
  isSafeInlineImageMime,
  resolveSafeDownloadMime,
  sanitizeDisplayFilename,
} from '@/lib/chat/file-validation';
import {
  readGuestCookie,
  verifyGuestTokenHash,
} from '@/lib/chat/guest-session';
import {
  getChatRepository,
  readDemoFile,
} from '@/lib/chat/repository';
import {
  CHAT_ATTACHMENTS_BUCKET,
  getSupabaseServiceClient,
  isSupabaseStorageConfigured,
} from '@/lib/supabase-server';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function noStoreJson(body: unknown, status = 200): NextResponse {
  return NextResponse.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  });
}

function toAsciiDispositionFilename(rawName: string): string {
  const sanitized = sanitizeDisplayFilename(rawName);
  return sanitized.replace(/[^\x20-\x7e]/g, '_').replace(/["\\]/g, '_');
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ messageId: string }> }
) {
  const { messageId } = await context.params;
  if (!UUID_PATTERN.test(messageId)) {
    return noStoreJson({ error: 'Invalid message ID.' }, 400);
  }

  try {
    // Reject completely unauthenticated requests BEFORE touching DB or Storage.
    const auth = await getAdminAuthContext();
    const guestToken = auth.authorized ? null : await readGuestCookie();
    if (!auth.authorized && !guestToken) {
      return noStoreJson({ error: 'Forbidden.' }, 403);
    }

    const repo = getChatRepository();
    const record = await repo.getMessageWithSession(messageId);
    if (!record || !record.attachmentPath) {
      return noStoreJson({ error: 'Attachment not found.' }, 404);
    }

    let allowed = auth.authorized;
    if (
      !allowed &&
      guestToken &&
      record.sessionExpiresAt.getTime() > Date.now() &&
      verifyGuestTokenHash(guestToken, record.visitorTokenHash)
    ) {
      allowed = true;
    }

    if (!allowed) {
      return noStoreJson({ error: 'Forbidden.' }, 403);
    }

    if (
      !record.attachmentPath.startsWith(`${record.sessionId}/`) ||
      record.attachmentPath.includes('..') ||
      record.attachmentPath.includes('\\')
    ) {
      return noStoreJson({ error: 'Invalid attachment reference.' }, 404);
    }

    let payloadBytes: Uint8Array;
    const verifiedMime = resolveSafeDownloadMime(record.message.attachmentType);
    const rawName = record.message.attachmentName || 'attachment';

    if (isSupabaseStorageConfigured()) {
      const supabase = getSupabaseServiceClient();
      if (!supabase) {
        return noStoreJson({ error: 'Storage client unavailable.' }, 503);
      }
      const { data, error } = await supabase.storage
        .from(CHAT_ATTACHMENTS_BUCKET)
        .download(record.attachmentPath);

      if (error || !data) {
        return noStoreJson({ error: 'Attachment object not found.' }, 404);
      }
      payloadBytes = new Uint8Array(await data.arrayBuffer());
    } else if (process.env.NODE_ENV !== 'production') {
      const entry = readDemoFile(record.attachmentPath);
      if (!entry) {
        return noStoreJson({ error: 'Demo attachment not found.' }, 404);
      }
      payloadBytes = entry.bytes;
    } else {
      return noStoreJson({ error: 'Attachment storage unavailable.' }, 503);
    }

    const inlineAllowed = isSafeInlineImageMime(verifiedMime);
    const asciiName = toAsciiDispositionFilename(rawName);
    const disposition = inlineAllowed
      ? `inline; filename="${asciiName}"`
      : `attachment; filename="${asciiName}"`;

    return new NextResponse(Buffer.from(payloadBytes), {
      status: 200,
      headers: {
        'Content-Type': verifiedMime,
        'Content-Disposition': disposition,
        'Content-Length': String(payloadBytes.byteLength),
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'private, no-store, max-age=0',
        'Content-Security-Policy': "default-src 'none'; sandbox",
      },
    });
  } catch {
    return noStoreJson({ error: 'Could not retrieve attachment.' }, 503);
  }
}
