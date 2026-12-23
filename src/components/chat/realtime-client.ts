'use client';

import {
  getSupabaseBrowserClient,
  isSupabaseBrowserConfigured,
} from '@/lib/supabase';
import type { ChatBroadcastEvent, ChatMessageDTO, ChatSender, ChatSessionStatus } from '@/types/chat';

const LOCAL_CHANNEL_NAME = 'cankoroot-local-chat-v1';
const ADMIN_PRESENCE_CHANNEL = 'presence:admin-status';
const ADMIN_INBOX_CHANNEL = 'admin:chat-inbox';
const RECONNECT_BASE_MS = 1500;
const RECONNECT_MAX_MS = 30_000;
const RECONNECT_MAX_ATTEMPTS = 6;
const SAFE_ATTACHMENT_URL_PATTERN =
  /^\/api\/chat\/attachments\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type RealtimeConnectionState = 'connected' | 'reconnecting' | 'offline';

function isBrowserOnline(): boolean {
  if (typeof navigator === 'undefined') return true;
  return navigator.onLine !== false;
}

export function isSafeAttachmentUrl(url: unknown): url is string {
  return typeof url === 'string' && SAFE_ATTACHMENT_URL_PATTERN.test(url);
}

function sanitizeIncomingMessage(raw: unknown): ChatMessageDTO | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }
  const m = raw as Record<string, unknown>;
  if (
    typeof m.id !== 'string' ||
    typeof m.sessionId !== 'string' ||
    (m.sender !== 'VISITOR' && m.sender !== 'ADMIN') ||
    (m.status !== 'SENT' && m.status !== 'READ') ||
    typeof m.createdAt !== 'string'
  ) {
    return null;
  }

  return {
    id: m.id,
    sessionId: m.sessionId,
    sender: m.sender,
    content: typeof m.content === 'string' ? m.content : null,
    attachmentUrl: isSafeAttachmentUrl(m.attachmentUrl) ? m.attachmentUrl : null,
    attachmentName: typeof m.attachmentName === 'string' ? m.attachmentName : null,
    attachmentType: typeof m.attachmentType === 'string' ? m.attachmentType : null,
    attachmentSize:
      typeof m.attachmentSize === 'number' && Number.isFinite(m.attachmentSize)
        ? m.attachmentSize
        : null,
    status: m.status,
    readAt: typeof m.readAt === 'string' ? m.readAt : null,
    createdAt: m.createdAt,
  };
}

function sanitizeBroadcastEvent(raw: unknown): ChatBroadcastEvent | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }
  const ev = raw as Record<string, unknown>;
  const payload = ev.payload as Record<string, unknown> | undefined;
  if (!payload || typeof payload !== 'object') {
    return null;
  }

  switch (ev.type) {
    case 'new_message': {
      const message = sanitizeIncomingMessage(payload.message);
      return message ? { type: 'new_message', payload: { message } } : null;
    }
    case 'messages_read': {
      if (
        typeof payload.sessionId !== 'string' ||
        (payload.reader !== 'VISITOR' && payload.reader !== 'ADMIN') ||
        !Array.isArray(payload.messageIds) ||
        typeof payload.readAt !== 'string'
      ) {
        return null;
      }
      const messageIds = payload.messageIds.filter(
        (item): item is string => typeof item === 'string'
      );
      return {
        type: 'messages_read',
        payload: {
          sessionId: payload.sessionId,
          reader: payload.reader,
          messageIds,
          readAt: payload.readAt,
        },
      };
    }
    case 'typing': {
      if (
        typeof payload.sessionId !== 'string' ||
        (payload.sender !== 'VISITOR' && payload.sender !== 'ADMIN')
      ) {
        return null;
      }
      return {
        type: 'typing',
        payload: {
          sessionId: payload.sessionId,
          sender: payload.sender,
          isTyping: Boolean(payload.isTyping),
        },
      };
    }
    case 'session_status': {
      if (
        typeof payload.sessionId !== 'string' ||
        (payload.status !== 'OPEN' && payload.status !== 'ARCHIVED')
      ) {
        return null;
      }
      return {
        type: 'session_status',
        payload: {
          sessionId: payload.sessionId,
          status: payload.status as ChatSessionStatus,
        },
      };
    }
    case 'session_deleted': {
      if (typeof payload.sessionId !== 'string') {
        return null;
      }
      return {
        type: 'session_deleted',
        payload: { sessionId: payload.sessionId },
      };
    }
    default:
      return null;
  }
}

type LocalPacket =
  | { kind: 'presence'; online: boolean; at: number }
  | { kind: 'presence_query' }
  | { kind: 'session_event'; sessionId: string; event: ChatBroadcastEvent }
  | { kind: 'inbox_update'; sessionId: string };

function openLocalChannel(): BroadcastChannel | null {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') {
    return null;
  }
  try {
    return new BroadcastChannel(LOCAL_CHANNEL_NAME);
  } catch {
    return null;
  }
}

export function publishLocalDemoEvent(
  sessionId: string,
  event: ChatBroadcastEvent
): void {
  if (isSupabaseBrowserConfigured()) return;
  const ch = openLocalChannel();
  if (!ch) return;
  const packet: LocalPacket = { kind: 'session_event', sessionId, event };
  ch.postMessage(packet);
  ch.close();
}

export function publishLocalInboxPing(sessionId: string): void {
  if (isSupabaseBrowserConfigured()) return;
  const ch = openLocalChannel();
  if (!ch) return;
  const packet: LocalPacket = { kind: 'inbox_update', sessionId };
  ch.postMessage(packet);
  ch.close();
}

export function subscribeAdminPresence(
  onChange: (online: boolean) => void
): () => void {
  const supabase = getSupabaseBrowserClient();

  if (supabase) {
    const channel = supabase.channel(ADMIN_PRESENCE_CHANNEL);

    const evaluate = () => {
      const state = channel.presenceState();
      const online = Object.keys(state).length > 0;
      onChange(online);
    };

    channel
      .on('presence', { event: 'sync' }, evaluate)
      .on('presence', { event: 'join' }, evaluate)
      .on('presence', { event: 'leave' }, evaluate)
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }

  // Local BroadcastChannel fallback for 2-tab demo testing
  const ch = openLocalChannel();
  if (!ch) {
    onChange(false);
    return () => {};
  }

  let lastSeen = 0;
  let currentlyOnline = false;

  const setOnline = (next: boolean) => {
    if (currentlyOnline !== next) {
      currentlyOnline = next;
      onChange(next);
    }
  };

  ch.onmessage = (msg: MessageEvent<LocalPacket>) => {
    const data = msg.data;
    if (!data || data.kind !== 'presence') return;
    if (data.online) {
      lastSeen = Date.now();
      setOnline(true);
    } else {
      lastSeen = 0;
      setOnline(false);
    }
  };

  // Query any open admin tab immediately
  ch.postMessage({ kind: 'presence_query' } satisfies LocalPacket);

  const stalenessTimer = window.setInterval(() => {
    if (currentlyOnline && Date.now() - lastSeen > 7000) {
      setOnline(false);
    }
  }, 2000);

  return () => {
    window.clearInterval(stalenessTimer);
    ch.close();
  };
}

export function trackAdminPresence(): () => void {
  const supabase = getSupabaseBrowserClient();

  if (supabase) {
    const channel = supabase.channel(ADMIN_PRESENCE_CHANNEL, {
      config: {
        presence: { key: 'admin' },
      },
    });

    channel.subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        void channel.track({
          online: true,
          at: new Date().toISOString(),
        });
      }
    });

    return () => {
      void channel.untrack().finally(() => {
        void supabase.removeChannel(channel);
      });
    };
  }

  // Local BroadcastChannel fallback with 3s heartbeat
  const ch = openLocalChannel();
  if (!ch) {
    return () => {};
  }

  const announce = (online: boolean) => {
    ch.postMessage({
      kind: 'presence',
      online,
      at: Date.now(),
    } satisfies LocalPacket);
  };

  ch.onmessage = (msg: MessageEvent<LocalPacket>) => {
    if (msg.data?.kind === 'presence_query') {
      announce(true);
    }
  };

  announce(true);
  const heartbeat = window.setInterval(() => announce(true), 3000);
  const onUnload = () => announce(false);
  window.addEventListener('beforeunload', onUnload);

  return () => {
    window.clearInterval(heartbeat);
    window.removeEventListener('beforeunload', onUnload);
    announce(false);
    ch.close();
  };
}

export function subscribeSessionChannel(
  sessionId: string,
  realtimeSecret: string,
  onEvent: (event: ChatBroadcastEvent) => void,
  onStatusChange?: (status: RealtimeConnectionState) => void
): {
  unsubscribe: () => void;
  emitTyping: (sender: ChatSender, isTyping: boolean) => void;
} {
  const supabase = getSupabaseBrowserClient();

  if (supabase) {
    const topic = `chat:session:${sessionId}:${realtimeSecret}`;
    let disposed = false;
    let attempt = 0;
    let reconnectTimer: number | null = null;
    let activeChannel: ReturnType<typeof supabase.channel> | null = null;
    let lastReported: RealtimeConnectionState | null = null;

    const reportStatus = (next: RealtimeConnectionState) => {
      if (disposed || lastReported === next) return;
      lastReported = next;
      onStatusChange?.(next);
    };

    const clearReconnectTimer = () => {
      if (reconnectTimer !== null) {
        window.clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
    };

    const scheduleReconnect = () => {
      if (disposed || reconnectTimer !== null) return;
      if (!isBrowserOnline()) {
        reportStatus('offline');
        return;
      }
      if (attempt >= RECONNECT_MAX_ATTEMPTS) {
        reportStatus('offline');
        return;
      }
      reportStatus('reconnecting');
      const delay = Math.min(RECONNECT_BASE_MS * 2 ** attempt, RECONNECT_MAX_MS);
      attempt += 1;
      reconnectTimer = window.setTimeout(() => {
        reconnectTimer = null;
        if (!disposed) {
          connect();
        }
      }, delay);
    };

    const teardownCurrentChannel = () => {
      if (!activeChannel) return;
      const toRemove = activeChannel;
      activeChannel = null;
      void supabase.removeChannel(toRemove);
    };

    const connect = () => {
      if (disposed) return;
      clearReconnectTimer();
      teardownCurrentChannel();

      const channel = supabase.channel(topic, {
        config: { broadcast: { self: false } },
      });
      activeChannel = channel;

      channel
        .on('broadcast', { event: 'new_message' }, ({ payload }) => {
          const sanitized = sanitizeBroadcastEvent({ type: 'new_message', payload });
          if (sanitized) onEvent(sanitized);
        })
        .on('broadcast', { event: 'messages_read' }, ({ payload }) => {
          const sanitized = sanitizeBroadcastEvent({ type: 'messages_read', payload });
          if (sanitized) onEvent(sanitized);
        })
        .on('broadcast', { event: 'typing' }, ({ payload }) => {
          const sanitized = sanitizeBroadcastEvent({ type: 'typing', payload });
          if (sanitized) onEvent(sanitized);
        })
        .on('broadcast', { event: 'session_status' }, ({ payload }) => {
          const sanitized = sanitizeBroadcastEvent({ type: 'session_status', payload });
          if (sanitized) onEvent(sanitized);
        })
        .on('broadcast', { event: 'session_deleted' }, ({ payload }) => {
          const sanitized = sanitizeBroadcastEvent({ type: 'session_deleted', payload });
          if (sanitized) onEvent(sanitized);
        })
        .subscribe((status) => {
          if (disposed || activeChannel !== channel) return;
          if (status === 'SUBSCRIBED') {
            attempt = 0;
            clearReconnectTimer();
            reportStatus('connected');
          } else if (
            status === 'CHANNEL_ERROR' ||
            status === 'TIMED_OUT' ||
            status === 'CLOSED'
          ) {
            scheduleReconnect();
          }
        });
    };

    const handleOffline = () => {
      clearReconnectTimer();
      reportStatus('offline');
    };

    const handleOnline = () => {
      if (disposed) return;
      attempt = 0;
      reportStatus('reconnecting');
      connect();
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('offline', handleOffline);
      window.addEventListener('online', handleOnline);
    }

    if (isBrowserOnline()) {
      connect();
    } else {
      reportStatus('offline');
    }

    return {
      unsubscribe: () => {
        disposed = true;
        clearReconnectTimer();
        if (typeof window !== 'undefined') {
          window.removeEventListener('offline', handleOffline);
          window.removeEventListener('online', handleOnline);
        }
        teardownCurrentChannel();
      },
      emitTyping: (sender: ChatSender, isTyping: boolean) => {
        if (disposed || !activeChannel) return;
        void activeChannel.send({
          type: 'broadcast',
          event: 'typing',
          payload: { sessionId, sender, isTyping },
        });
      },
    };
  }

  // Local BroadcastChannel fallback
  const ch = openLocalChannel();
  if (!ch) {
    onStatusChange?.(isBrowserOnline() ? 'connected' : 'offline');
    return {
      unsubscribe: () => {},
      emitTyping: () => {},
    };
  }

  const handleLocalOffline = () => onStatusChange?.('offline');
  const handleLocalOnline = () => onStatusChange?.('connected');
  if (typeof window !== 'undefined') {
    window.addEventListener('offline', handleLocalOffline);
    window.addEventListener('online', handleLocalOnline);
    onStatusChange?.(isBrowserOnline() ? 'connected' : 'offline');
  }

  ch.onmessage = (msg: MessageEvent<LocalPacket>) => {
    const data = msg.data;
    if (data?.kind === 'session_event' && data.sessionId === sessionId) {
      const sanitized = sanitizeBroadcastEvent(data.event);
      if (sanitized) {
        onEvent(sanitized);
      }
    }
  };

  return {
    unsubscribe: () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('offline', handleLocalOffline);
        window.removeEventListener('online', handleLocalOnline);
      }
      ch.close();
    },
    emitTyping: (sender: ChatSender, isTyping: boolean) => {
      ch.postMessage({
        kind: 'session_event',
        sessionId,
        event: {
          type: 'typing',
          payload: { sessionId, sender, isTyping },
        },
      } satisfies LocalPacket);
    },
  };
}

export function subscribeAdminInbox(
  onPing: (sessionId?: string) => void,
  onStatusChange?: (status: RealtimeConnectionState) => void
): () => void {
  const supabase = getSupabaseBrowserClient();

  if (supabase) {
    let disposed = false;
    let attempt = 0;
    let reconnectTimer: number | null = null;
    let activeChannel: ReturnType<typeof supabase.channel> | null = null;
    let lastReported: RealtimeConnectionState | null = null;

    const reportStatus = (next: RealtimeConnectionState) => {
      if (disposed || lastReported === next) return;
      lastReported = next;
      onStatusChange?.(next);
    };

    const clearReconnectTimer = () => {
      if (reconnectTimer !== null) {
        window.clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
    };

    const scheduleReconnect = () => {
      if (disposed || reconnectTimer !== null) return;
      if (!isBrowserOnline()) {
        reportStatus('offline');
        return;
      }
      if (attempt >= RECONNECT_MAX_ATTEMPTS) {
        reportStatus('offline');
        return;
      }
      reportStatus('reconnecting');
      const delay = Math.min(RECONNECT_BASE_MS * 2 ** attempt, RECONNECT_MAX_MS);
      attempt += 1;
      reconnectTimer = window.setTimeout(() => {
        reconnectTimer = null;
        if (!disposed) {
          connect();
        }
      }, delay);
    };

    const teardownCurrentChannel = () => {
      if (!activeChannel) return;
      const toRemove = activeChannel;
      activeChannel = null;
      void supabase.removeChannel(toRemove);
    };

    const connect = () => {
      if (disposed) return;
      clearReconnectTimer();
      teardownCurrentChannel();

      const channel = supabase.channel(ADMIN_INBOX_CHANNEL);
      activeChannel = channel;

      channel
        .on('broadcast', { event: 'inbox_update' }, ({ payload }) => {
          onPing(typeof payload?.sessionId === 'string' ? payload.sessionId : undefined);
        })
        .subscribe((status) => {
          if (disposed || activeChannel !== channel) return;
          if (status === 'SUBSCRIBED') {
            attempt = 0;
            clearReconnectTimer();
            reportStatus('connected');
          } else if (
            status === 'CHANNEL_ERROR' ||
            status === 'TIMED_OUT' ||
            status === 'CLOSED'
          ) {
            scheduleReconnect();
          }
        });
    };

    const handleOffline = () => {
      clearReconnectTimer();
      reportStatus('offline');
    };

    const handleOnline = () => {
      if (disposed) return;
      attempt = 0;
      reportStatus('reconnecting');
      connect();
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('offline', handleOffline);
      window.addEventListener('online', handleOnline);
    }

    if (isBrowserOnline()) {
      connect();
    } else {
      reportStatus('offline');
    }

    return () => {
      disposed = true;
      clearReconnectTimer();
      if (typeof window !== 'undefined') {
        window.removeEventListener('offline', handleOffline);
        window.removeEventListener('online', handleOnline);
      }
      teardownCurrentChannel();
    };
  }

  const ch = openLocalChannel();
  if (!ch) {
    onStatusChange?.(isBrowserOnline() ? 'connected' : 'offline');
    return () => {};
  }

  const handleLocalOffline = () => onStatusChange?.('offline');
  const handleLocalOnline = () => onStatusChange?.('connected');
  if (typeof window !== 'undefined') {
    window.addEventListener('offline', handleLocalOffline);
    window.addEventListener('online', handleLocalOnline);
    onStatusChange?.(isBrowserOnline() ? 'connected' : 'offline');
  }

  ch.onmessage = (msg: MessageEvent<LocalPacket>) => {
    if (msg.data?.kind === 'inbox_update') {
      onPing(msg.data.sessionId);
    }
  };

  return () => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('offline', handleLocalOffline);
      window.removeEventListener('online', handleLocalOnline);
    }
    ch.close();
  };
}
