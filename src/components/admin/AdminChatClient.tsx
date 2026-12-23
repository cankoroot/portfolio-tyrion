'use client';

import * as React from 'react';
import {
  AlertCircle,
  Archive,
  ArchiveRestore,
  ArrowDown,
  Loader2,
  Trash2,
} from 'lucide-react';
import { ChatInput } from '@/components/chat/ChatInput';
import { ImageLightbox } from '@/components/chat/ImageLightbox';
import { MessageBubble } from '@/components/chat/MessageBubble';
import {
  publishLocalDemoEvent,
  subscribeAdminInbox,
  subscribeSessionChannel,
  trackAdminPresence,
  type RealtimeConnectionState,
} from '@/components/chat/realtime-client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type {
  AdminChatSessionSummaryDTO,
  ChatMessageDTO,
  ChatMode,
  ChatSessionDTO,
  ChatSessionStatus,
} from '@/types/chat';

function formatShortTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
}

function mergeUnique(
  prev: ChatMessageDTO[],
  incoming: ChatMessageDTO
): ChatMessageDTO[] {
  if (prev.some((m) => m.id === incoming.id)) {
    return prev.map((m) => (m.id === incoming.id ? incoming : m));
  }
  return [...prev, incoming];
}

export function AdminChatClient({ mode }: { mode: ChatMode }) {
  const [filter, setFilter] = React.useState<'ALL' | ChatSessionStatus>('OPEN');
  const [sessions, setSessions] = React.useState<AdminChatSessionSummaryDTO[]>([]);
  const [loadingList, setLoadingList] = React.useState(true);
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [activeSession, setActiveSession] = React.useState<ChatSessionDTO | null>(
    null
  );
  const [loadingDetail, setLoadingDetail] = React.useState(false);
  const [visitorTyping, setVisitorTyping] = React.useState(false);
  const [inboxConnection, setInboxConnection] =
    React.useState<RealtimeConnectionState>('connected');
  const [sessionConnection, setSessionConnection] =
    React.useState<RealtimeConnectionState>('connected');
  const [sending, setSending] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [showScrollBtn, setShowScrollBtn] = React.useState(false);
  const [lightbox, setLightbox] = React.useState<{
    open: boolean;
    src: string | null;
    name: string | null;
  }>({ open: false, src: null, name: null });

  const scrollContainerRef = React.useRef<HTMLDivElement | null>(null);
  const scrollEndRef = React.useRef<HTMLDivElement | null>(null);
  const emitTypingRef = React.useRef<((isTyping: boolean) => void) | null>(null);
  const typingTimerRef = React.useRef<number | null>(null);
  const selectedIdRef = React.useRef<string | null>(null);
  const loadSessionsRef = React.useRef<(silent?: boolean) => Promise<void>>(
    async () => {}
  );
  const loadSessionDetailRef = React.useRef<(id: string) => Promise<void>>(
    async () => {}
  );
  const prevInboxConnRef = React.useRef<RealtimeConnectionState>('connected');
  const prevSessionConnRef = React.useRef<RealtimeConnectionState>('connected');

  const connectionState: RealtimeConnectionState =
    inboxConnection === 'offline' || sessionConnection === 'offline'
      ? 'offline'
      : inboxConnection === 'reconnecting' || sessionConnection === 'reconnecting'
        ? 'reconnecting'
        : 'connected';

  const scrollToBottom = React.useCallback((behavior: ScrollBehavior = 'smooth') => {
    scrollEndRef.current?.scrollIntoView({ behavior, block: 'end' });
  }, []);

  const handleStreamScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBtn(distanceFromBottom > 120);
  };

  const loadSessions = React.useCallback(
    async (silent = false) => {
      if (!silent) setLoadingList(true);
      try {
        const url =
          filter === 'ALL'
            ? '/api/chat/admin/sessions'
            : `/api/chat/admin/sessions?status=${filter}`;
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) {
          if (!silent) setError('Oturum listesi alınamadı.');
          return;
        }
        const data = (await res.json()) as {
          sessions: AdminChatSessionSummaryDTO[];
        };
        setSessions(data.sessions);
      } catch {
        if (!silent) setError('Oturum listesi alınamadı.');
      } finally {
        if (!silent) setLoadingList(false);
      }
    },
    [filter]
  );

  const markReadAsAdmin = React.useCallback(
    async (sessionId: string) => {
      try {
        const res = await fetch('/api/chat/read', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId, asAdmin: true }),
        });
        if (!res.ok) return;
        const data = (await res.json()) as {
          messageIds?: string[];
          readAt?: string;
        };
        if (data.messageIds && data.messageIds.length > 0 && data.readAt) {
          const readSet = new Set(data.messageIds);
          setActiveSession((prev) =>
            prev && prev.id === sessionId
              ? {
                  ...prev,
                  messages: prev.messages.map((m) =>
                    readSet.has(m.id)
                      ? { ...m, status: 'READ', readAt: data.readAt! }
                      : m
                  ),
                }
              : prev
          );
          setSessions((prev) =>
            prev.map((s) => (s.id === sessionId ? { ...s, unreadCount: 0 } : s))
          );
          if (mode === 'demo') {
            publishLocalDemoEvent(sessionId, {
              type: 'messages_read',
              payload: {
                sessionId,
                reader: 'ADMIN',
                messageIds: data.messageIds,
                readAt: data.readAt,
              },
            });
          }
        }
      } catch {
        // Non-blocking
      }
    },
    [mode]
  );

  const loadSessionDetail = React.useCallback(
    async (id: string) => {
      setLoadingDetail(true);
      setError(null);
      setConfirmDelete(false);
      try {
        const res = await fetch(`/api/chat/admin/sessions/${id}`, {
          cache: 'no-store',
        });
        if (selectedIdRef.current !== id) {
          return;
        }
        if (!res.ok) {
          setError('Oturum detayı yüklenemedi.');
          return;
        }
        const data = (await res.json()) as { session: ChatSessionDTO };
        if (selectedIdRef.current !== id) {
          return;
        }
        setActiveSession(data.session);
        if (
          data.session.messages.some(
            (m) => m.sender === 'VISITOR' && m.status === 'SENT'
          )
        ) {
          void markReadAsAdmin(id);
        }
      } catch {
        if (selectedIdRef.current === id) {
          setError('Oturum detayı yüklenemedi.');
        }
      } finally {
        if (selectedIdRef.current === id) {
          setLoadingDetail(false);
        }
      }
    },
    [markReadAsAdmin]
  );

  React.useEffect(() => {
    return trackAdminPresence();
  }, []);

  React.useEffect(() => {
    let active = true;
    const url =
      filter === 'ALL'
        ? '/api/chat/admin/sessions'
        : `/api/chat/admin/sessions?status=${filter}`;

    fetch(url, { cache: 'no-store' })
      .then(async (res) => {
        if (!active) return;
        if (!res.ok) {
          setError('Oturum listesi alınamadı.');
          return;
        }
        const data = (await res.json()) as {
          sessions: AdminChatSessionSummaryDTO[];
        };
        if (active) {
          setSessions(data.sessions);
        }
      })
      .catch(() => {
        if (active) setError('Oturum listesi alınamadı.');
      })
      .finally(() => {
        if (active) setLoadingList(false);
      });

    return () => {
      active = false;
    };
  }, [filter]);

  React.useEffect(() => {
    loadSessionsRef.current = loadSessions;
  }, [loadSessions]);

  React.useEffect(() => {
    loadSessionDetailRef.current = loadSessionDetail;
  }, [loadSessionDetail]);

  React.useEffect(() => {
    return subscribeAdminInbox(
      (updatedId) => {
        void loadSessionsRef.current(true);
        if (updatedId && updatedId === selectedIdRef.current) {
          void loadSessionDetailRef.current(updatedId);
        }
      },
      (status) => {
        const previous = prevInboxConnRef.current;
        prevInboxConnRef.current = status;
        setInboxConnection(status);
        if (
          status === 'connected' &&
          (previous === 'reconnecting' || previous === 'offline')
        ) {
          void loadSessionsRef.current(true);
          if (selectedIdRef.current) {
            void loadSessionDetailRef.current(selectedIdRef.current);
          }
        }
      }
    );
  }, []);

  const activeId = activeSession?.id ?? null;
  const activeSecret = activeSession?.realtimeSecret ?? null;

  React.useEffect(() => {
    if (!activeId || !activeSecret) {
      emitTypingRef.current = null;
      return;
    }

    const { unsubscribe, emitTyping } = subscribeSessionChannel(
      activeId,
      activeSecret,
      (event) => {
        if (event.type === 'new_message') {
          const msg = event.payload.message;
          setActiveSession((prev) =>
            prev && prev.id === activeId
              ? { ...prev, messages: mergeUnique(prev.messages, msg) }
              : prev
          );
          if (msg.sender === 'VISITOR') {
            setVisitorTyping(false);
            void markReadAsAdmin(activeId);
          }
          void loadSessions(true);
        } else if (event.type === 'messages_read') {
          const idSet = new Set(event.payload.messageIds);
          setActiveSession((prev) =>
            prev && prev.id === activeId
              ? {
                  ...prev,
                  messages: prev.messages.map((m) =>
                    idSet.has(m.id)
                      ? { ...m, status: 'READ', readAt: event.payload.readAt }
                      : m
                  ),
                }
              : prev
          );
        } else if (event.type === 'typing' && event.payload.sender === 'VISITOR') {
          setVisitorTyping(event.payload.isTyping);
          if (typingTimerRef.current !== null) {
            window.clearTimeout(typingTimerRef.current);
            typingTimerRef.current = null;
          }
          if (event.payload.isTyping) {
            typingTimerRef.current = window.setTimeout(() => {
              typingTimerRef.current = null;
              setVisitorTyping(false);
            }, 4000);
          }
        }
      },
      (status) => {
        const previous = prevSessionConnRef.current;
        prevSessionConnRef.current = status;
        setSessionConnection(status);
        if (
          status === 'connected' &&
          (previous === 'reconnecting' || previous === 'offline')
        ) {
          void loadSessionsRef.current(true);
          if (selectedIdRef.current === activeId) {
            void loadSessionDetailRef.current(activeId);
          }
        }
      }
    );

    emitTypingRef.current = (isTyping: boolean) => emitTyping('ADMIN', isTyping);

    return () => {
      emitTypingRef.current = null;
      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
        typingTimerRef.current = null;
      }
      unsubscribe();
    };
  }, [activeId, activeSecret, markReadAsAdmin, loadSessions]);

  React.useEffect(() => {
    if (activeSession?.messages.length || visitorTyping) {
      scrollToBottom('smooth');
    }
  }, [activeSession?.messages.length, visitorTyping, scrollToBottom]);

  const handleSelectSession = (id: string) => {
    selectedIdRef.current = id;
    setSelectedId(id);
    setVisitorTyping(false);
    setShowScrollBtn(false);
    void loadSessionDetail(id);
  };

  const handleSendText = async (content: string) => {
    if (!activeSession) return;
    const targetId = activeSession.id;
    setSending(true);
    setError(null);
    try {
      const res = await fetch('/api/chat/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: targetId,
          asAdmin: true,
          content,
        }),
      });
      const data = (await res.json()) as {
        message?: ChatMessageDTO;
        error?: string;
      };
      if (!res.ok || !data.message) {
        setError(data.error ?? 'Mesaj gönderilemedi.');
        return;
      }
      const persisted = data.message;
      setActiveSession((prev) =>
        prev && prev.id === targetId
          ? { ...prev, messages: mergeUnique(prev.messages, persisted) }
          : prev
      );
      if (mode === 'demo') {
        publishLocalDemoEvent(targetId, {
          type: 'new_message',
          payload: { message: persisted },
        });
      }
      void loadSessions(true);
    } catch {
      setError('Mesaj gönderilemedi.');
    } finally {
      setSending(false);
    }
  };

  const handleSendFile = async (file: File, caption: string) => {
    if (!activeSession) return;
    const targetId = activeSession.id;
    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.set('file', file);
      formData.set('asAdmin', 'true');
      formData.set('sessionId', targetId);
      if (caption) formData.set('content', caption);

      const res = await fetch('/api/chat/upload', {
        method: 'POST',
        body: formData,
      });
      const data = (await res.json()) as {
        message?: ChatMessageDTO;
        error?: string;
      };
      if (!res.ok || !data.message) {
        setError(data.error ?? 'Dosya gönderilemedi.');
        return;
      }
      const persisted = data.message;
      setActiveSession((prev) =>
        prev && prev.id === targetId
          ? { ...prev, messages: mergeUnique(prev.messages, persisted) }
          : prev
      );
      if (mode === 'demo') {
        publishLocalDemoEvent(targetId, {
          type: 'new_message',
          payload: { message: persisted },
        });
      }
      void loadSessions(true);
    } catch {
      setError('Dosya gönderilemedi.');
    } finally {
      setUploading(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!activeSession) return;
    const targetId = activeSession.id;
    const nextStatus: ChatSessionStatus =
      activeSession.status === 'OPEN' ? 'ARCHIVED' : 'OPEN';
    setError(null);
    try {
      const res = await fetch(`/api/chat/admin/sessions/${targetId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) {
        setError('Durum güncellenemedi.');
        return;
      }
      const data = (await res.json()) as { session: ChatSessionDTO };
      setActiveSession((prev) =>
        prev && prev.id === targetId ? data.session : prev
      );
      if (mode === 'demo') {
        publishLocalDemoEvent(targetId, {
          type: 'session_status',
          payload: { sessionId: targetId, status: nextStatus },
        });
      }
      void loadSessions(true);
    } catch {
      setError('Durum güncellenemedi.');
    }
  };

  const handleHardDelete = async () => {
    if (!activeSession) return;
    const idToDelete = activeSession.id;
    setError(null);
    try {
      const res = await fetch(`/api/chat/admin/sessions/${idToDelete}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        setError('Oturum silinemedi.');
        return;
      }
      if (mode === 'demo') {
        publishLocalDemoEvent(idToDelete, {
          type: 'session_deleted',
          payload: { sessionId: idToDelete },
        });
      }
      if (selectedIdRef.current === idToDelete) {
        selectedIdRef.current = null;
        setActiveSession(null);
        setSelectedId(null);
        setConfirmDelete(false);
      }
      void loadSessions(true);
    } catch {
      setError('Oturum silinemedi.');
    }
  };

  return (
    <>
      <div className="space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0ede6]/10 pb-4">
          <div>
            <p className="font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
              {'ADMIN // LIVE INBOX'}
            </p>
            <h1 className="font-display mt-1 text-2xl font-semibold tracking-[-0.025em] text-[#f0ede6] sm:text-3xl">
              Canlı Sohbet Konsolu
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {connectionState !== 'connected' ? (
              <span
                role="status"
                aria-live="polite"
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-[2px] border px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] uppercase',
                  connectionState === 'reconnecting'
                    ? 'border-[#ff4d00]/60 bg-[#ff4d00]/12 text-[#ff4d00]'
                    : 'border-[#f0ede6]/25 bg-[#181a1f] text-[#8a8984]'
                )}
              >
                <span
                  className={cn(
                    'h-1.5 w-1.5',
                    connectionState === 'reconnecting'
                      ? 'animate-pulse bg-[#ff4d00]'
                      : 'bg-[#8a8984]'
                  )}
                />
                <span>
                  {connectionState === 'reconnecting'
                    ? 'Yeniden bağlanıyor...'
                    : 'Çevrimdışı'}
                </span>
              </span>
            ) : null}
            <span className="inline-flex items-center gap-2 rounded-full border border-[#22c55e]/40 bg-[#22c55e]/10 px-3 py-1 font-mono text-[10px] tracking-[0.14em] text-[#86efac] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-[#22c55e]" />
              <span>ÇEVRİMİÇİ YAYIN AKTİF</span>
            </span>
          </div>
        </header>

        {mode === 'demo' ? (
          <div className="rounded-xl border border-[#d97706]/35 bg-[#181a1f] px-4 py-2.5 font-mono text-[11px] tracking-[0.06em] text-[#fcd34d]">
            YEREL DEMO MODU — 2 sekmede (/tr/iletisim ↔ /admin/chat) canlı test
            edebilirsiniz.
          </div>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-[#ff4d00]/55 bg-[#ff4d00]/10 p-3 font-mono text-xs text-[#f0ede6]"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-[#ff4d00]" />
            <span>{error}</span>
          </div>
        ) : null}

        {/* Unified Gemini-inspired Dual Pane (Sidebar strictly in Admin) */}
        <div className="grid min-h-[72vh] overflow-hidden rounded-2xl border border-[#f0ede6]/10 bg-[#0d0e11] xl:grid-cols-[310px_1fr]">
          {/* Admin Dark Sidebar */}
          <aside className="flex flex-col border-b border-[#f0ede6]/10 bg-[#0d0e11] xl:border-b-0 xl:border-r">
            <div className="space-y-3 border-b border-[#f0ede6]/10 p-4">
              <p className="font-mono text-[10px] font-medium tracking-[0.16em] text-[#8a8984] uppercase">
                Canlı Oturumlar
              </p>
              <div className="inline-flex w-full rounded-full border border-[#f0ede6]/12 bg-[#121316] p-1">
                {(['OPEN', 'ARCHIVED', 'ALL'] as const).map((item) => {
                  const active = filter === item;
                  const label =
                    item === 'OPEN'
                      ? 'Aktif'
                      : item === 'ARCHIVED'
                        ? 'Arşivli'
                        : 'Tümü';
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setFilter(item)}
                      className={cn(
                        'flex-1 rounded-full py-1.5 font-mono text-[10px] tracking-[0.1em] uppercase transition-colors',
                        active
                          ? 'bg-[#ff4d00] font-semibold text-[#0a0b0c]'
                          : 'text-[#8a8984] hover:text-[#f0ede6]'
                      )}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="max-h-[300px] flex-1 space-y-1 overflow-y-auto p-2 xl:max-h-[calc(72vh-92px)]">
              {loadingList ? (
                <div className="flex items-center justify-center py-12 font-mono text-xs text-[#8a8984]">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#ff4d00]" />
                  Yükleniyor...
                </div>
              ) : sessions.length === 0 ? (
                <p className="px-4 py-12 text-center font-mono text-xs text-[#8a8984]">
                  Oturum bulunamadı.
                </p>
              ) : (
                sessions.map((item) => {
                  const isSelected = selectedId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectSession(item.id)}
                      className={cn(
                        'block w-full rounded-xl px-3.5 py-3 text-left transition-colors',
                        isSelected
                          ? 'bg-[#1b1d22] text-[#f0ede6]'
                          : 'text-[#f0ede6]/85 hover:bg-[#15171c]'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-medium">
                          {item.visitorName ?? `#${item.id.slice(0, 6)}`}
                        </span>
                        <span className="shrink-0 font-mono text-[10px] text-[#8a8984]">
                          {formatShortTime(item.lastMessageAt)}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <p className="truncate text-xs text-[#8a8984]">
                          {item.lastMessagePreview || '—'}
                        </p>
                        {item.unreadCount > 0 ? (
                          <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[#ff4d00] px-1.5 font-mono text-[10px] font-semibold text-[#0a0b0c]">
                            {item.unreadCount}
                          </span>
                        ) : null}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          {/* Right Wide Chat Stage */}
          <div className="relative flex min-h-[540px] flex-col bg-[#0a0b0c]">
            {loadingDetail ? (
              <div className="m-auto inline-flex items-center gap-2 font-mono text-xs text-[#8a8984]">
                <Loader2 className="h-4 w-4 animate-spin text-[#ff4d00]" />
                <span>Oturum yükleniyor...</span>
              </div>
            ) : !activeSession ? (
              <div className="m-auto space-y-2 px-6 text-center">
                <p className="font-display text-xl font-medium text-[#f0ede6]">
                  Görüşme seçin
                </p>
                <p className="text-xs text-[#8a8984]">
                  Mesajları görüntülemek ve yanıtlamak için sol panelden bir oturum
                  seçin.
                </p>
              </div>
            ) : (
              <>
                <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#f0ede6]/10 bg-[#0d0e11] px-5 py-3.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-sm font-semibold text-[#f0ede6]">
                      {activeSession.visitorName ??
                        `SESSION // ${activeSession.id.slice(0, 6)}`}
                    </span>
                    <Badge
                      variant={activeSession.status === 'OPEN' ? 'signal' : 'outline'}
                    >
                      {activeSession.status}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => void handleToggleStatus()}
                    >
                      {activeSession.status === 'OPEN' ? (
                        <>
                          <Archive className="h-3.5 w-3.5" />
                          <span>Arşivle</span>
                        </>
                      ) : (
                        <>
                          <ArchiveRestore className="h-3.5 w-3.5" />
                          <span>Yeniden Aç</span>
                        </>
                      )}
                    </Button>

                    {!confirmDelete ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="danger"
                        onClick={() => setConfirmDelete(true)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Kalıcı Sil</span>
                      </Button>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant="danger"
                          onClick={() => void handleHardDelete()}
                        >
                          Onayla (KVKK Sil)
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => setConfirmDelete(false)}
                        >
                          Vazgeç
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                <div
                  ref={scrollContainerRef}
                  onScroll={handleStreamScroll}
                  className="flex-1 overflow-y-auto px-4 py-6 sm:px-8"
                >
                  <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
                    {activeSession.messages.map((message) => (
                      <MessageBubble
                        key={message.id}
                        message={message}
                        viewerRole="ADMIN"
                        visitorName={activeSession.visitorName}
                        sentLabel="İletildi"
                        readLabel="Görüldü"
                        onImageClick={(src, name) =>
                          setLightbox({ open: true, src, name })
                        }
                      />
                    ))}

                    {visitorTyping ? (
                      <div className="flex items-center gap-3">
                        <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-sm border border-[#f0ede6]/10 bg-[#121316] px-4 py-2.5 text-xs text-[#8a8984]">
                          <span className="inline-flex gap-1">
                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#ff4d00]" />
                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#ff4d00] [animation-delay:150ms]" />
                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#ff4d00] [animation-delay:300ms]" />
                          </span>
                          <span className="font-mono text-[10px] tracking-[0.12em] uppercase">
                            Ziyaretçi yazıyor...
                          </span>
                        </div>
                      </div>
                    ) : null}
                    <div ref={scrollEndRef} />
                  </div>
                </div>

                {showScrollBtn ? (
                  <button
                    type="button"
                    onClick={() => scrollToBottom('smooth')}
                    aria-label="En alta kaydır"
                    className="absolute bottom-24 left-1/2 z-10 inline-flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full border border-[#f0ede6]/20 bg-[#15171c] text-[#f0ede6] shadow-lg transition-colors hover:border-[#ff4d00] hover:text-[#ff4d00]"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                ) : null}

                <div className="shrink-0 bg-[#0a0b0c] px-4 pb-4 pt-2 sm:px-6">
                  <ChatInput
                    placeholder="Ziyaretçiye yanıt yazın..."
                    sendLabel="Yanıtla"
                    attachLabel="Dosya ekle"
                    uploadingLabel="Yükleniyor..."
                    fileHint="PNG, JPG, WEBP, GIF, PDF, TXT, MD, ZIP — maks. 10 MB"
                    fileErrorMessage="Dosya doğrulanamadı veya 10 MB sınırını aşıyor."
                    sending={sending}
                    uploading={uploading}
                    onSendText={handleSendText}
                    onSendFile={handleSendFile}
                    onTyping={(isTyping) => emitTypingRef.current?.(isTyping)}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <ImageLightbox
        open={lightbox.open}
        onOpenChange={(open) => setLightbox((prev) => ({ ...prev, open }))}
        src={lightbox.src}
        name={lightbox.name}
      />
    </>
  );
}
