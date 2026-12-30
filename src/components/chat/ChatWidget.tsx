'use client';

import * as React from 'react';
import Link from 'next/link';
import { AlertCircle, ArrowDown, Loader2, MessageSquare, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/EmptyState';
import { getDictionary, localizeHref } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { ChatMessageDTO, ChatMode, ChatSessionDTO } from '@/types/chat';
import type { Locale } from '@/types/content';
import { ChatInput } from './ChatInput';
import { ChatComposerCompanions } from './ChatComposerCompanions';
import { ImageLightbox } from './ImageLightbox';
import { MessageBubble } from './MessageBubble';
import { PresenceBadge } from './PresenceBadge';
import {
  publishLocalDemoEvent,
  publishLocalInboxPing,
  subscribeAdminPresence,
  subscribeSessionChannel,
  type RealtimeConnectionState,
} from './realtime-client';

function mergeUniqueMessages(
  prev: ChatMessageDTO[],
  incoming: ChatMessageDTO
): ChatMessageDTO[] {
  if (prev.some((item) => item.id === incoming.id)) {
    return prev.map((item) => (item.id === incoming.id ? incoming : item));
  }
  return [...prev, incoming];
}

export function ChatWidget({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale).chat;
  const [loading, setLoading] = React.useState(true);
  const [mode, setMode] = React.useState<ChatMode>('demo');
  const [session, setSession] = React.useState<ChatSessionDTO | null>(null);
  const [adminOnline, setAdminOnline] = React.useState(false);
  const [adminTyping, setAdminTyping] = React.useState(false);
  const [connectionState, setConnectionState] =
    React.useState<RealtimeConnectionState>('connected');
  const [optimisticIds, setOptimisticIds] = React.useState<Set<string>>(
    () => new Set()
  );

  // Composer & pre-session compact KVKK state
  const [draft, setDraft] = React.useState('');
  const [visitorName, setVisitorName] = React.useState('');
  const [website, setWebsite] = React.useState('');
  const [kvkkAck, setKvkkAck] = React.useState(false);
  const [kvkkHighlight, setKvkkHighlight] = React.useState(false);
  const [sending, setSending] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [showScrollBtn, setShowScrollBtn] = React.useState(false);

  const [lightbox, setLightbox] = React.useState<{
    open: boolean;
    src: string | null;
    name: string | null;
  }>({ open: false, src: null, name: null });

  const scrollContainerRef = React.useRef<HTMLDivElement | null>(null);
  const scrollEndRef = React.useRef<HTMLDivElement | null>(null);
  const composerRef = React.useRef<HTMLTextAreaElement | null>(null);
  const emitTypingRef = React.useRef<((isTyping: boolean) => void) | null>(null);
  const typingClearTimerRef = React.useRef<number | null>(null);
  const focusTimerRef = React.useRef<number | null>(null);
  const fetchSessionRef = React.useRef<(silent?: boolean) => Promise<void>>(
    async () => {}
  );
  const prevConnectionRef = React.useRef<RealtimeConnectionState>('connected');

  React.useEffect(() => {
    return () => {
      if (focusTimerRef.current !== null) {
        window.clearTimeout(focusTimerRef.current);
        focusTimerRef.current = null;
      }
    };
  }, []);

  const scrollToBottom = React.useCallback((behavior: ScrollBehavior = 'smooth') => {
    scrollEndRef.current?.scrollIntoView({ behavior, block: 'end' });
  }, []);

  const handleStreamScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBtn(distanceFromBottom > 120);
  };

  const markSessionRead = React.useCallback(
    async (sessionId: string) => {
      if (document.visibilityState !== 'visible') return;
      try {
        const res = await fetch('/api/chat/read', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId, asAdmin: false }),
        });
        if (!res.ok) return;
        const data = (await res.json()) as {
          messageIds?: string[];
          readAt?: string;
        };
        if (data.messageIds && data.messageIds.length > 0 && data.readAt) {
          const readSet = new Set(data.messageIds);
          setSession((prev) =>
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
          if (mode === 'demo') {
            publishLocalDemoEvent(sessionId, {
              type: 'messages_read',
              payload: {
                sessionId,
                reader: 'VISITOR',
                messageIds: data.messageIds,
                readAt: data.readAt,
              },
            });
            publishLocalInboxPing(sessionId);
          }
        }
      } catch {
        // Non-blocking
      }
    },
    [mode]
  );

  const fetchSession = React.useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const res = await fetch('/api/chat/session', { cache: 'no-store' });
        if (!res.ok) {
          if (!silent) setSession(null);
          return;
        }
        const data = (await res.json()) as {
          session: ChatSessionDTO | null;
          mode?: ChatMode;
        };
        if (data.mode) setMode(data.mode);
        setSession(data.session);
        if (
          data.session &&
          data.session.messages.some(
            (m) => m.sender === 'ADMIN' && m.status === 'SENT'
          )
        ) {
          void markSessionRead(data.session.id);
        }
      } catch {
        if (!silent) setError(dict.errorGeneric);
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [dict.errorGeneric, markSessionRead]
  );

  React.useEffect(() => {
    let active = true;
    fetch('/api/chat/session', { cache: 'no-store' })
      .then(async (res) => {
        if (!active) return;
        if (!res.ok) {
          setSession(null);
          return;
        }
        const data = (await res.json()) as {
          session: ChatSessionDTO | null;
          mode?: ChatMode;
        };
        if (!active) return;
        if (data.mode) setMode(data.mode);
        setSession(data.session);
        if (
          data.session &&
          data.session.messages.some(
            (m) => m.sender === 'ADMIN' && m.status === 'SENT'
          )
        ) {
          void markSessionRead(data.session.id);
        }
      })
      .catch(() => {
        if (active) setError(dict.errorGeneric);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [dict.errorGeneric, markSessionRead]);

  React.useEffect(() => {
    return subscribeAdminPresence((online) => {
      setAdminOnline(online);
    });
  }, []);

  React.useEffect(() => {
    const onFocus = () => {
      if (session) {
        void fetchSession(true);
      }
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onFocus);
    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onFocus);
    };
  }, [session, fetchSession]);

  const sessionId = session?.id ?? null;
  const realtimeSecret = session?.realtimeSecret ?? null;

  React.useEffect(() => {
    fetchSessionRef.current = fetchSession;
  }, [fetchSession]);

  React.useEffect(() => {
    if (!sessionId || !realtimeSecret) {
      emitTypingRef.current = null;
      return;
    }

    const { unsubscribe, emitTyping } = subscribeSessionChannel(
      sessionId,
      realtimeSecret,
      (event) => {
        if (event.type === 'new_message') {
          const incoming = event.payload.message;
          setSession((prev) =>
            prev && prev.id === sessionId
              ? { ...prev, messages: mergeUniqueMessages(prev.messages, incoming) }
              : prev
          );
          if (incoming.sender === 'ADMIN') {
            setAdminTyping(false);
            void markSessionRead(sessionId);
          }
        } else if (event.type === 'messages_read') {
          const idSet = new Set(event.payload.messageIds);
          setSession((prev) =>
            prev && prev.id === sessionId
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
        } else if (event.type === 'typing' && event.payload.sender === 'ADMIN') {
          setAdminTyping(event.payload.isTyping);
          if (typingClearTimerRef.current !== null) {
            window.clearTimeout(typingClearTimerRef.current);
            typingClearTimerRef.current = null;
          }
          if (event.payload.isTyping) {
            typingClearTimerRef.current = window.setTimeout(() => {
              typingClearTimerRef.current = null;
              setAdminTyping(false);
            }, 4000);
          }
        } else if (event.type === 'session_status') {
          setSession((prev) =>
            prev && prev.id === sessionId
              ? { ...prev, status: event.payload.status }
              : prev
          );
        } else if (event.type === 'session_deleted') {
          setSession((prev) => (prev && prev.id === sessionId ? null : prev));
        }
      },
      (status) => {
        const previous = prevConnectionRef.current;
        prevConnectionRef.current = status;
        setConnectionState(status);
        if (
          status === 'connected' &&
          (previous === 'reconnecting' || previous === 'offline')
        ) {
          void fetchSessionRef.current(true);
        }
      }
    );

    emitTypingRef.current = (isTyping: boolean) => emitTyping('VISITOR', isTyping);

    return () => {
      emitTypingRef.current = null;
      if (typingClearTimerRef.current !== null) {
        window.clearTimeout(typingClearTimerRef.current);
        typingClearTimerRef.current = null;
      }
      unsubscribe();
    };
  }, [sessionId, realtimeSecret, markSessionRead]);

  React.useEffect(() => {
    if (session?.messages.length || adminTyping) {
      scrollToBottom('smooth');
    }
  }, [session?.messages.length, adminTyping, scrollToBottom]);

  const ensureKvkkBeforeFirstMessage = React.useCallback((): boolean => {
    if (session) return true;
    if (kvkkAck) {
      setKvkkHighlight(false);
      return true;
    }
    setKvkkHighlight(true);
    setError(dict.kvkkRequiredHint);
    return false;
  }, [session, kvkkAck, dict.kvkkRequiredHint]);

  const createFirstSession = React.useCallback(
    async (
      initialText: string
    ): Promise<{ session: ChatSessionDTO; mode: ChatMode } | null> => {
      const res = await fetch('/api/chat/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitorName: visitorName.trim(),
          initialMessage: initialText,
          kvkkNoticeAck: true,
          website,
          locale,
        }),
      });
      const data = (await res.json()) as {
        session?: ChatSessionDTO;
        mode?: ChatMode;
        error?: string;
      };
      if (!res.ok || !data.session) {
        setError(data.error ?? dict.errorGeneric);
        return null;
      }
      const effectiveMode: ChatMode = data.mode ?? mode;
      if (data.mode) setMode(data.mode);
      setSession(data.session);
      setVisitorName('');
      setWebsite('');
      setKvkkAck(false);
      setKvkkHighlight(false);
      if (effectiveMode === 'demo') {
        publishLocalInboxPing(data.session.id);
      }
      return { session: data.session, mode: effectiveMode };
    },
    [visitorName, website, locale, dict.errorGeneric, mode]
  );

  const handleResetSession = async () => {
    setError(null);
    setKvkkHighlight(false);
    try {
      await fetch('/api/chat/session', { method: 'DELETE' });
    } catch {
      // Ignore cleanup errors
    }
    setSession(null);
    setAdminTyping(false);
    setShowScrollBtn(false);
  };

  const handleSendText = async (content: string) => {
    setError(null);
    if (!session) {
      if (!ensureKvkkBeforeFirstMessage()) return;
      setSending(true);
      try {
        await createFirstSession(content);
      } catch {
        setError(dict.errorGeneric);
      } finally {
        setSending(false);
      }
      return;
    }

    if (session.status === 'ARCHIVED') return;
    const targetSessionId = session.id;
    setSending(true);

    const tempId = `temp-${Date.now()}`;
    const optimistic: ChatMessageDTO = {
      id: tempId,
      sessionId: targetSessionId,
      sender: 'VISITOR',
      content,
      attachmentUrl: null,
      attachmentName: null,
      attachmentType: null,
      attachmentSize: null,
      status: 'SENT',
      readAt: null,
      createdAt: new Date().toISOString(),
    };

    setOptimisticIds((prev) => new Set(prev).add(tempId));
    setSession((prev) =>
      prev && prev.id === targetSessionId
        ? { ...prev, messages: [...prev.messages, optimistic] }
        : prev
    );

    try {
      const res = await fetch('/api/chat/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });
      const data = (await res.json()) as {
        message?: ChatMessageDTO;
        error?: string;
      };

      if (!res.ok || !data.message) {
        setSession((prev) =>
          prev && prev.id === targetSessionId
            ? { ...prev, messages: prev.messages.filter((m) => m.id !== tempId) }
            : prev
        );
        setError(data.error ?? dict.errorGeneric);
        return;
      }

      const persisted = data.message;
      setSession((prev) =>
        prev && prev.id === targetSessionId
          ? {
              ...prev,
              messages: prev.messages.map((m) => (m.id === tempId ? persisted : m)),
            }
          : prev
      );
      if (mode === 'demo') {
        publishLocalDemoEvent(targetSessionId, {
          type: 'new_message',
          payload: { message: persisted },
        });
        publishLocalInboxPing(targetSessionId);
      }
    } catch {
      setSession((prev) =>
        prev && prev.id === targetSessionId
          ? { ...prev, messages: prev.messages.filter((m) => m.id !== tempId) }
          : prev
      );
      setError(dict.errorGeneric);
    } finally {
      setOptimisticIds((prev) => {
        const next = new Set(prev);
        next.delete(tempId);
        return next;
      });
      setSending(false);
    }
  };

  const handleSendFile = async (file: File, caption: string) => {
    setError(null);
    let activeSess = session;
    let effectiveMode: ChatMode = mode;

    if (!activeSess) {
      if (!ensureKvkkBeforeFirstMessage()) return;
      setUploading(true);
      try {
        const created = await createFirstSession('');
        if (!created) {
          setUploading(false);
          return;
        }
        activeSess = created.session;
        effectiveMode = created.mode;
      } catch {
        setError(dict.errorGeneric);
        setUploading(false);
        return;
      }
    } else if (activeSess.status === 'ARCHIVED') {
      return;
    }

    const targetSessionId = activeSess.id;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.set('file', file);
      if (caption) {
        formData.set('content', caption);
      }

      const res = await fetch('/api/chat/upload', {
        method: 'POST',
        body: formData,
      });
      const data = (await res.json()) as {
        message?: ChatMessageDTO;
        error?: string;
      };
      if (!res.ok || !data.message) {
        setError(data.error ?? dict.errorFile);
        return;
      }

      const persisted = data.message;
      setSession((prev) =>
        prev && prev.id === targetSessionId
          ? { ...prev, messages: mergeUniqueMessages(prev.messages, persisted) }
          : prev
      );
      if (effectiveMode === 'demo') {
        publishLocalDemoEvent(targetSessionId, {
          type: 'new_message',
          payload: { message: persisted },
        });
        publishLocalInboxPing(targetSessionId);
      }
    } catch {
      setError(dict.errorFile);
    } finally {
      setUploading(false);
    }
  };

  const applyQuickPrompt = (text: string) => {
    setDraft(text);
    if (focusTimerRef.current !== null) {
      window.clearTimeout(focusTimerRef.current);
    }
    focusTimerRef.current = window.setTimeout(() => {
      focusTimerRef.current = null;
      composerRef.current?.focus();
    }, 0);
  };

  const hasMessages = Boolean(session && session.messages.length > 0);

  return (
    <>
      <div className="relative flex min-h-[74vh] max-h-[82vh] w-full flex-col overflow-hidden rounded-2xl border border-[#f0ede6]/10 bg-[#0d0e11]">
        {/* Minimal Gemini-style Header */}
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#f0ede6]/10 bg-[#0d0e11]/95 px-4 py-3.5 sm:px-6">
          <div className="flex min-w-0 flex-wrap items-center gap-3">
            <div
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#ff4d00] font-mono text-xs font-semibold text-[#0a0b0c]"
            >
              C
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="truncate text-sm font-semibold text-[#f0ede6]">
                  Burak &ldquo;cankoroot&rdquo; Yaldız
                </span>
                <span className="hidden rounded-full border border-[#f0ede6]/12 bg-[#15171c] px-2 py-0.5 font-mono text-[9px] tracking-[0.12em] text-[#8a8984] uppercase sm:inline-block">
                  {dict.directHumanBadge}
                </span>
              </div>
              <div className="mt-0.5">
                <PresenceBadge online={adminOnline} locale={locale} compact />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {connectionState !== 'connected' ? (
              <span
                role="status"
                aria-live="polite"
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-[2px] border px-2 py-0.5 font-mono text-[9px] tracking-[0.14em] uppercase',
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
                    ? locale === 'tr'
                      ? 'Yeniden bağlanıyor...'
                      : 'Reconnecting...'
                    : locale === 'tr'
                      ? 'Çevrimdışı'
                      : 'Offline'}
                </span>
              </span>
            ) : null}
            {mode === 'demo' ? (
              <span className="rounded-full border border-[#d97706]/45 bg-[#d97706]/10 px-2.5 py-1 font-mono text-[9px] tracking-[0.12em] text-[#fcd34d] uppercase">
                DEMO
              </span>
            ) : null}
            {session ? (
              <button
                type="button"
                onClick={() => void handleResetSession()}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#f0ede6]/14 bg-[#15171c] px-3 py-1.5 font-mono text-[10px] tracking-[0.12em] text-[#f0ede6] uppercase transition-colors hover:border-[#ff4d00] hover:text-[#ff4d00]"
              >
                <RotateCcw className="h-3 w-3" />
                <span className="hidden sm:inline">{dict.newSessionButton}</span>
              </button>
            ) : null}
          </div>
        </header>

        {/* Scrollable Message Stage */}
        <div
          ref={scrollContainerRef}
          onScroll={handleStreamScroll}
          data-lenis-prevent
          className="relative flex flex-1 flex-col overflow-y-auto px-4 py-6 sm:px-8"
        >
          {loading ? (
            <div className="m-auto inline-flex items-center gap-2.5 font-mono text-xs tracking-[0.14em] text-[#8a8984] uppercase">
              <Loader2 className="h-4 w-4 animate-spin text-[#ff4d00]" />
              <span>{locale === 'tr' ? 'HAT KONTROL EDİLİYOR...' : 'CHECKING LINE...'}</span>
            </div>
          ) : !session && !hasMessages ? (
            <div className="m-auto flex max-w-2xl flex-col items-center space-y-4 py-4 text-center sm:space-y-5 sm:py-6">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#ff4d00]/40 bg-[#ff4d00]/12 font-mono text-lg font-semibold text-[#ff4d00]">
                C
              </div>
              <div className="space-y-3">
                <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#f0ede6] sm:text-4xl">
                  {dict.welcomeTitle}
                </h2>
                <p className="mx-auto max-w-xl text-sm leading-relaxed text-[#8a8984] sm:text-base">
                  {dict.welcomeSubtitle}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                {dict.quickPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => applyQuickPrompt(prompt)}
                    className="rounded-full border border-[#f0ede6]/14 bg-[#15171c] px-4 py-2 text-xs text-[#f0ede6]/90 transition-colors hover:border-[#ff4d00]/65 hover:bg-[#1b1d22] hover:text-[#f0ede6]"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : session && !hasMessages ? (
            <div className="m-auto w-full max-w-md py-8">
              <EmptyState
                code="CHAT // READY"
                icon={MessageSquare}
                title={dict.emptyMessages}
                description={dict.welcomeSubtitle}
              />
            </div>
          ) : (
            <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
              {session?.messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  viewerRole="VISITOR"
                  visitorName={session.visitorName}
                  sending={optimisticIds.has(message.id)}
                  sentLabel={dict.statusSent}
                  readLabel={dict.statusRead}
                  onImageClick={(src, name) =>
                    setLightbox({ open: true, src, name })
                  }
                />
              ))}

              {adminTyping ? (
                <div className="flex items-center gap-3">
                  <div
                    aria-hidden="true"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#ff4d00] font-mono text-xs font-semibold text-[#0a0b0c]"
                  >
                    C
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-sm border border-[#f0ede6]/10 bg-[#121316] px-4 py-3 text-xs text-[#8a8984]">
                    <span className="inline-flex gap-1">
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#ff4d00]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#ff4d00] [animation-delay:150ms]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#ff4d00] [animation-delay:300ms]" />
                    </span>
                    <span className="font-mono text-[10px] tracking-[0.12em] uppercase">
                      {locale === 'tr' ? 'Burak yazıyor...' : 'Burak is typing...'}
                    </span>
                  </div>
                </div>
              ) : null}
              <div ref={scrollEndRef} />
            </div>
          )}
        </div>

        {/* Scroll to bottom floating pill */}
        {showScrollBtn && hasMessages ? (
          <button
            type="button"
            onClick={() => scrollToBottom('smooth')}
            aria-label={dict.scrollToBottom}
            className="absolute bottom-36 left-1/2 z-10 inline-flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full border border-[#f0ede6]/20 bg-[#15171c] text-[#f0ede6] shadow-lg transition-colors hover:border-[#ff4d00] hover:text-[#ff4d00] sm:bottom-40"
          >
            <ArrowDown className="h-4 w-4" />
          </button>
        ) : null}

        {/* Bottom Dock: Floating Composer + Compact Pre-Session KVKK Strip */}
        <div className="shrink-0 bg-[#0d0e11] px-4 pb-4 pt-0 sm:px-6">
          {error ? (
            <div
              role="alert"
              className="mx-auto mb-2.5 flex max-w-3xl items-center gap-2 rounded-xl border border-[#ff4d00]/55 bg-[#ff4d00]/10 px-3.5 py-2 font-mono text-[11px] text-[#f0ede6]"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#ff4d00]" />
              <span>{error}</span>
            </div>
          ) : null}

          {session?.status === 'ARCHIVED' ? (
            <div className="mx-auto flex max-w-3xl flex-col items-start justify-between gap-3 rounded-2xl border border-[#f0ede6]/12 bg-[#15171c] px-5 py-4 sm:flex-row sm:items-center">
              <p className="text-xs text-[#8a8984]">{dict.archivedBanner}</p>
              <Button
                type="button"
                size="sm"
                variant="primary"
                onClick={() => void handleResetSession()}
              >
                {dict.newSessionButton}
              </Button>
            </div>
          ) : (
            <div className="space-y-2.5">
              <ChatInput
                placeholder={dict.composerPlaceholder}
                sendLabel={dict.sendButton}
                attachLabel={dict.attachFile}
                uploadingLabel={dict.uploadingFile}
                fileHint={dict.fileLimitHint}
                fileErrorMessage={dict.errorFile}
                draft={draft}
                onDraftChange={setDraft}
                textareaRef={composerRef}
                ariaDescribedBy={!session ? 'hint-chat-kvkk-m6' : undefined}
                topSlot={<ChatComposerCompanions locale={locale} />}
                onBeforeSubmit={!session ? ensureKvkkBeforeFirstMessage : undefined}
                sending={sending}
                uploading={uploading}
                onSendText={handleSendText}
                onSendFile={handleSendFile}
                onTyping={
                  session ? (isTyping) => emitTypingRef.current?.(isTyping) : undefined
                }
              />

              {/* Compact pre-session alias + mandatory KVKK check (hidden once session starts) */}
              {!session && !loading ? (
                <div
                  className={cn(
                    'mx-auto max-w-3xl space-y-1.5 rounded-xl border px-3.5 py-2.5 transition-colors',
                    kvkkHighlight
                      ? 'border-[#ff4d00] bg-[#ff4d00]/10'
                      : 'border-[#f0ede6]/8 bg-[#121316]/80'
                  )}
                >
                  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
                    >
                      <input
                        type="text"
                        name="website"
                        tabIndex={-1}
                        autoComplete="off"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                      />
                    </div>
                    <input
                      type="text"
                      value={visitorName}
                      onChange={(e) => setVisitorName(e.target.value)}
                      maxLength={60}
                      placeholder={
                        locale === 'tr'
                          ? 'Adınız (isteğe bağlı)'
                          : 'Your name (optional)'
                      }
                      aria-label={dict.visitorNameLabel}
                      className="h-7 w-full shrink-0 rounded-full border border-[#f0ede6]/12 bg-[#0a0b0c] px-3 text-xs text-[#f0ede6] placeholder:text-[#8a8984] focus:border-[#ff4d00] focus:outline-none sm:w-44"
                    />

                    <label className="flex cursor-pointer items-start gap-2 text-[11px] leading-snug text-[#f0ede6]/85">
                      <input
                        type="checkbox"
                        checked={kvkkAck}
                        onChange={(e) => {
                          setKvkkAck(e.target.checked);
                          if (e.target.checked) {
                            setKvkkHighlight(false);
                            setError((prev) =>
                              prev === dict.kvkkRequiredHint ? null : prev
                            );
                          }
                        }}
                        aria-describedby="hint-chat-kvkk-m6"
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded-[2px] border border-[#f0ede6]/30 bg-[#0a0b0c] accent-[#ff4d00]"
                      />
                      <span>
                        {dict.kvkkPrefix}
                        <Link
                          href={localizeHref(locale, '/gizlilik')}
                          className="text-[#f0ede6] underline decoration-[#ff4d00]/80 underline-offset-2 hover:text-[#ff4d00]"
                        >
                          {dict.kvkkLinkLabel}
                        </Link>
                        {dict.kvkkSuffix}{' '}
                        <span className="text-[#ff4d00]" aria-hidden="true">
                          *
                        </span>
                      </span>
                    </label>
                  </div>

                  <p
                    id="hint-chat-kvkk-m6"
                    className="text-[10px] leading-snug text-[#8a8984]"
                  >
                    {locale === 'tr'
                      ? 'KVKK m.6: Sağlık, kimlik, finansal parola gibi özel nitelikli veri paylaşmayın. · '
                      : 'KVKK Art. 6: Do not share health, ID, or credential data. · '}
                    {dict.fileLimitHint}
                  </p>
                </div>
              ) : null}
            </div>
          )}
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
