import 'server-only';
import type { ChatBroadcastEvent } from '@/types/chat';

export function getSessionRealtimeTopic(
  sessionId: string,
  realtimeSecret: string
): string {
  return `chat:session:${sessionId}:${realtimeSecret}`;
}

export const ADMIN_INBOX_REALTIME_TOPIC = 'admin:chat-inbox';

async function emitRealtimeBroadcast(
  topic: string,
  event: string,
  payload: Record<string, unknown>
): Promise<void> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (
    !url ||
    !serviceRoleKey ||
    url.includes('<project-ref>') ||
    !/^https?:\/\//i.test(url)
  ) {
    return;
  }

  const endpoint = `${url.replace(/\/+$/, '')}/realtime/v1/api/broadcast`;

  try {
    await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${serviceRoleKey}`,
        apikey: serviceRoleKey,
      },
      body: JSON.stringify({
        messages: [
          {
            topic,
            event,
            payload,
          },
        ],
      }),
      signal: AbortSignal.timeout(2500),
    });
  } catch {
    // Non-blocking: realtime broadcast failure must never fail database writes.
  }
}

export async function emitSessionChatEvent(
  sessionId: string,
  realtimeSecret: string,
  event: ChatBroadcastEvent
): Promise<void> {
  const topic = getSessionRealtimeTopic(sessionId, realtimeSecret);
  await emitRealtimeBroadcast(topic, event.type, event.payload as Record<string, unknown>);
}

export async function emitAdminInboxPing(
  sessionId: string,
  kind: 'new_session' | 'new_message' | 'messages_read' | 'session_status' | 'session_deleted'
): Promise<void> {
  await emitRealtimeBroadcast(ADMIN_INBOX_REALTIME_TOPIC, 'inbox_update', {
    sessionId,
    kind,
    at: new Date().toISOString(),
  });
}
