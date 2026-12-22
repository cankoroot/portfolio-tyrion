import 'server-only';
import { randomUUID } from 'node:crypto';
import type { PrismaClient } from '@/generated/prisma/client';
import { getPrismaClient, hasDatabaseUrl } from '@/lib/db';
import { generateGuestToken, generateRealtimeSecret, hashGuestToken } from '@/lib/chat/guest-session';
import type {
  AdminChatSessionSummaryDTO,
  ChatMessageDTO,
  ChatMessageStatus,
  ChatMode,
  ChatSender,
  ChatSessionDTO,
  ChatSessionStatus,
} from '@/types/chat';

export const MAX_DEMO_TOTAL_BYTES = 40 * 1024 * 1024; // 40 MB total demo upload cap
export const MAX_DEMO_SESSIONS = 200;

export interface CreateSessionParams {
  visitorName: string | null;
  visitorTokenHash: string;
  realtimeSecret: string;
  kvkkNoticeAck: boolean;
  kvkkAckAt: Date;
  policyVersion: string;
  expiresAt: Date;
  initialMessage?: string | null;
}

export interface CreateMessageParams {
  id?: string;
  sessionId: string;
  sender: ChatSender;
  content: string | null;
  attachmentPath?: string | null;
  attachmentName?: string | null;
  attachmentType?: string | null;
  attachmentSize?: number | null;
}

export interface SessionWithAuthRecord {
  session: ChatSessionDTO;
  visitorTokenHash: string;
}

export interface MessageWithAuthRecord {
  message: ChatMessageDTO;
  attachmentPath: string | null;
  sessionId: string;
  sessionExpiresAt: Date;
  realtimeSecret: string;
  visitorTokenHash: string;
}

export interface DemoFileEntry {
  bytes: Uint8Array;
  mime: string;
  name: string;
}

export interface ChatRepository {
  createSession(params: CreateSessionParams): Promise<ChatSessionDTO>;
  getSessionByTokenHash(tokenHash: string): Promise<SessionWithAuthRecord | null>;
  getSessionById(sessionId: string): Promise<SessionWithAuthRecord | null>;
  listSessionsWithUnread(status?: ChatSessionStatus): Promise<AdminChatSessionSummaryDTO[]>;
  createMessage(params: CreateMessageParams): Promise<{
    message: ChatMessageDTO;
    realtimeSecret: string;
  }>;
  getMessageWithSession(messageId: string): Promise<MessageWithAuthRecord | null>;
  markMessagesRead(
    sessionId: string,
    reader: ChatSender
  ): Promise<{ messageIds: string[]; readAt: string; realtimeSecret: string }>;
  updateSessionStatus(
    sessionId: string,
    status: ChatSessionStatus
  ): Promise<{ session: ChatSessionDTO; realtimeSecret: string } | null>;
  deleteSessionHard(
    sessionId: string
  ): Promise<{ deleted: boolean; attachmentPaths: string[]; realtimeSecret: string | null }>;
  listSessionAttachmentPaths(sessionId: string): Promise<string[]>;
}

function buildAttachmentUrl(
  messageId: string,
  hasAttachment: boolean
): string | null {
  return hasAttachment ? `/api/chat/attachments/${messageId}` : null;
}

function buildPreview(
  content: string | null,
  attachmentName: string | null
): string {
  if (content && content.trim()) {
    const trimmed = content.trim().replace(/\s+/g, ' ');
    return trimmed.length > 96 ? `${trimmed.slice(0, 96)}…` : trimmed;
  }
  if (attachmentName) {
    return `[DOSYA] ${attachmentName}`;
  }
  return '';
}

class PrismaChatRepository implements ChatRepository {
  constructor(private readonly prisma: PrismaClient) {}

  private mapMessage(row: {
    id: string;
    sessionId: string;
    sender: ChatSender;
    content: string | null;
    attachmentPath: string | null;
    attachmentName: string | null;
    attachmentType: string | null;
    attachmentSize: number | null;
    status: ChatMessageStatus;
    readAt: Date | null;
    createdAt: Date;
  }): ChatMessageDTO {
    return {
      id: row.id,
      sessionId: row.sessionId,
      sender: row.sender,
      content: row.content,
      attachmentUrl: buildAttachmentUrl(row.id, Boolean(row.attachmentPath)),
      attachmentName: row.attachmentName,
      attachmentType: row.attachmentType,
      attachmentSize: row.attachmentSize,
      status: row.status,
      readAt: row.readAt ? row.readAt.toISOString() : null,
      createdAt: row.createdAt.toISOString(),
    };
  }

  async createSession(params: CreateSessionParams): Promise<ChatSessionDTO> {
    const now = new Date();
    const created = await this.prisma.chatSession.create({
      data: {
        visitorName: params.visitorName,
        visitorTokenHash: params.visitorTokenHash,
        realtimeSecret: params.realtimeSecret,
        status: 'OPEN',
        kvkkNoticeAck: params.kvkkNoticeAck,
        kvkkAckAt: params.kvkkAckAt,
        policyVersion: params.policyVersion,
        expiresAt: params.expiresAt,
        lastMessageAt: now,
        ...(params.initialMessage
          ? {
              messages: {
                create: {
                  sender: 'VISITOR',
                  content: params.initialMessage,
                  status: 'SENT',
                },
              },
            }
          : {}),
      },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    return {
      id: created.id,
      visitorName: created.visitorName,
      status: created.status,
      realtimeSecret: created.realtimeSecret,
      lastMessageAt: created.lastMessageAt.toISOString(),
      createdAt: created.createdAt.toISOString(),
      expiresAt: created.expiresAt.toISOString(),
      messages: created.messages.map((m) => this.mapMessage(m)),
    };
  }

  async getSessionByTokenHash(tokenHash: string): Promise<SessionWithAuthRecord | null> {
    const row = await this.prisma.chatSession.findUnique({
      where: { visitorTokenHash: tokenHash },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });
    if (!row || row.expiresAt.getTime() <= Date.now()) {
      return null;
    }

    return {
      visitorTokenHash: row.visitorTokenHash,
      session: {
        id: row.id,
        visitorName: row.visitorName,
        status: row.status,
        realtimeSecret: row.realtimeSecret,
        lastMessageAt: row.lastMessageAt.toISOString(),
        createdAt: row.createdAt.toISOString(),
        expiresAt: row.expiresAt.toISOString(),
        messages: row.messages.map((m) => this.mapMessage(m)),
      },
    };
  }

  async getSessionById(sessionId: string): Promise<SessionWithAuthRecord | null> {
    const row = await this.prisma.chatSession.findUnique({
      where: { id: sessionId },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });
    if (!row) {
      return null;
    }

    return {
      visitorTokenHash: row.visitorTokenHash,
      session: {
        id: row.id,
        visitorName: row.visitorName,
        status: row.status,
        realtimeSecret: row.realtimeSecret,
        lastMessageAt: row.lastMessageAt.toISOString(),
        createdAt: row.createdAt.toISOString(),
        expiresAt: row.expiresAt.toISOString(),
        messages: row.messages.map((m) => this.mapMessage(m)),
      },
    };
  }

  async listSessionsWithUnread(
    status?: ChatSessionStatus
  ): Promise<AdminChatSessionSummaryDTO[]> {
    const rows = await this.prisma.chatSession.findMany({
      where: status ? { status } : undefined,
      orderBy: { lastMessageAt: 'desc' },
      include: {
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: {
            content: true,
            attachmentName: true,
            sender: true,
          },
        },
        _count: {
          select: {
            messages: {
              where: {
                sender: 'VISITOR',
                status: 'SENT',
              },
            },
          },
        },
      },
    });

    return rows.map((row) => {
      const last = row.messages[0];
      return {
        id: row.id,
        visitorName: row.visitorName,
        status: row.status,
        realtimeSecret: row.realtimeSecret,
        lastMessageAt: row.lastMessageAt.toISOString(),
        createdAt: row.createdAt.toISOString(),
        expiresAt: row.expiresAt.toISOString(),
        lastMessagePreview: last
          ? buildPreview(last.content, last.attachmentName)
          : '',
        lastMessageSender: last ? last.sender : null,
        unreadCount: row._count.messages,
      };
    });
  }

  async createMessage(params: CreateMessageParams): Promise<{
    message: ChatMessageDTO;
    realtimeSecret: string;
  }> {
    const messageId = params.id ?? randomUUID();
    const hasAttachment = Boolean(params.attachmentPath);
    const attachmentUrl = buildAttachmentUrl(messageId, hasAttachment);

    const [created, updatedSession] = await this.prisma.$transaction([
      this.prisma.chatMessage.create({
        data: {
          id: messageId,
          sessionId: params.sessionId,
          sender: params.sender,
          content: params.content,
          attachmentPath: params.attachmentPath ?? null,
          attachmentUrl,
          attachmentName: params.attachmentName ?? null,
          attachmentType: params.attachmentType ?? null,
          attachmentSize: params.attachmentSize ?? null,
          status: 'SENT',
        },
      }),
      this.prisma.chatSession.update({
        where: { id: params.sessionId },
        data: { lastMessageAt: new Date() },
        select: { realtimeSecret: true },
      }),
    ]);

    return {
      message: this.mapMessage(created),
      realtimeSecret: updatedSession.realtimeSecret,
    };
  }

  async getMessageWithSession(messageId: string): Promise<MessageWithAuthRecord | null> {
    const row = await this.prisma.chatMessage.findUnique({
      where: { id: messageId },
      include: {
        session: {
          select: {
            id: true,
            expiresAt: true,
            realtimeSecret: true,
            visitorTokenHash: true,
          },
        },
      },
    });
    if (!row) {
      return null;
    }

    return {
      message: this.mapMessage(row),
      attachmentPath: row.attachmentPath,
      sessionId: row.session.id,
      sessionExpiresAt: row.session.expiresAt,
      realtimeSecret: row.session.realtimeSecret,
      visitorTokenHash: row.session.visitorTokenHash,
    };
  }

  async markMessagesRead(
    sessionId: string,
    reader: ChatSender
  ): Promise<{ messageIds: string[]; readAt: string; realtimeSecret: string }> {
    const targetSender: ChatSender = reader === 'ADMIN' ? 'VISITOR' : 'ADMIN';
    const now = new Date();

    const [pending, session] = await Promise.all([
      this.prisma.chatMessage.findMany({
        where: {
          sessionId,
          sender: targetSender,
          status: 'SENT',
        },
        select: { id: true },
      }),
      this.prisma.chatSession.findUnique({
        where: { id: sessionId },
        select: { realtimeSecret: true },
      }),
    ]);

    const messageIds = pending.map((item) => item.id);
    if (messageIds.length > 0) {
      await this.prisma.chatMessage.updateMany({
        where: { id: { in: messageIds } },
        data: { status: 'READ', readAt: now },
      });
    }

    return {
      messageIds,
      readAt: now.toISOString(),
      realtimeSecret: session?.realtimeSecret ?? '',
    };
  }

  async updateSessionStatus(
    sessionId: string,
    status: ChatSessionStatus
  ): Promise<{ session: ChatSessionDTO; realtimeSecret: string } | null> {
    const existing = await this.prisma.chatSession.findUnique({
      where: { id: sessionId },
      select: { id: true },
    });
    if (!existing) {
      return null;
    }

    const updated = await this.prisma.chatSession.update({
      where: { id: sessionId },
      data: { status },
      include: {
        messages: { orderBy: { createdAt: 'asc' } },
      },
    });

    return {
      realtimeSecret: updated.realtimeSecret,
      session: {
        id: updated.id,
        visitorName: updated.visitorName,
        status: updated.status,
        realtimeSecret: updated.realtimeSecret,
        lastMessageAt: updated.lastMessageAt.toISOString(),
        createdAt: updated.createdAt.toISOString(),
        expiresAt: updated.expiresAt.toISOString(),
        messages: updated.messages.map((m) => this.mapMessage(m)),
      },
    };
  }

  async deleteSessionHard(
    sessionId: string
  ): Promise<{ deleted: boolean; attachmentPaths: string[]; realtimeSecret: string | null }> {
    const existing = await this.prisma.chatSession.findUnique({
      where: { id: sessionId },
      include: {
        messages: {
          where: { attachmentPath: { not: null } },
          select: { attachmentPath: true },
        },
      },
    });
    if (!existing) {
      return { deleted: false, attachmentPaths: [], realtimeSecret: null };
    }

    const attachmentPaths = existing.messages
      .map((m) => m.attachmentPath)
      .filter((p): p is string => Boolean(p));

    await this.prisma.chatSession.delete({
      where: { id: sessionId },
    });

    return {
      deleted: true,
      attachmentPaths,
      realtimeSecret: existing.realtimeSecret,
    };
  }

  async listSessionAttachmentPaths(sessionId: string): Promise<string[]> {
    const rows = await this.prisma.chatMessage.findMany({
      where: {
        sessionId,
        attachmentPath: { not: null },
      },
      select: { attachmentPath: true },
    });
    return rows
      .map((r) => r.attachmentPath)
      .filter((p): p is string => Boolean(p));
  }
}

interface DemoStoredMessage extends ChatMessageDTO {
  attachmentPath: string | null;
}

interface DemoStoredSession {
  id: string;
  visitorName: string | null;
  visitorTokenHash: string;
  realtimeSecret: string;
  status: ChatSessionStatus;
  kvkkNoticeAck: boolean;
  kvkkAckAt: Date;
  policyVersion: string;
  expiresAt: Date;
  lastMessageAt: Date;
  createdAt: Date;
  messages: DemoStoredMessage[];
}

interface DemoChatStore {
  sessions: Map<string, DemoStoredSession>;
  files: Map<string, DemoFileEntry>;
  totalFileBytes: number;
}

const globalForDemoChat = globalThis as unknown as {
  __cankorootDemoChatStore?: DemoChatStore;
};

function getDemoStore(): DemoChatStore {
  if (!globalForDemoChat.__cankorootDemoChatStore) {
    const now = new Date();
    const earlier = new Date(now.getTime() - 1000 * 60 * 14);
    const seedId = '0194c900-0001-7000-8000-000000004821';
    const seedMsgId = '0194c901-0001-7000-8000-000000000001';

    const seedSession: DemoStoredSession = {
      id: seedId,
      visitorName: '[DEMO] Örnek Ziyaretçi',
      visitorTokenHash: hashGuestToken(generateGuestToken()),
      realtimeSecret: generateRealtimeSecret(),
      status: 'OPEN',
      kvkkNoticeAck: true,
      kvkkAckAt: earlier,
      policyVersion: 'v1.0-2026-12',
      expiresAt: new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000),
      lastMessageAt: earlier,
      createdAt: earlier,
      messages: [
        {
          id: seedMsgId,
          sessionId: seedId,
          sender: 'VISITOR',
          content:
            '[DEMO] Merhaba Burak, PostgreSQL RLS ve Next.js 16 mimari danışmanlığı hakkında görüşmek istiyorum.',
          attachmentPath: null,
          attachmentUrl: null,
          attachmentName: null,
          attachmentType: null,
          attachmentSize: null,
          status: 'SENT',
          readAt: null,
          createdAt: earlier.toISOString(),
        },
      ],
    };

    const sessions = new Map<string, DemoStoredSession>();
    sessions.set(seedId, seedSession);

    globalForDemoChat.__cankorootDemoChatStore = {
      sessions,
      files: new Map(),
      totalFileBytes: 0,
    };
  }

  return globalForDemoChat.__cankorootDemoChatStore;
}

export function saveDemoFile(
  path: string,
  entry: DemoFileEntry
): { ok: true } | { ok: false; error: string } {
  const store = getDemoStore();
  if (store.totalFileBytes + entry.bytes.byteLength > MAX_DEMO_TOTAL_BYTES) {
    return {
      ok: false,
      error: 'Demo in-memory attachment storage quota (40 MB) reached.',
    };
  }
  store.files.set(path, entry);
  store.totalFileBytes += entry.bytes.byteLength;
  return { ok: true };
}

export function readDemoFile(path: string): DemoFileEntry | null {
  return getDemoStore().files.get(path) ?? null;
}

export function deleteDemoFile(path: string): void {
  const store = getDemoStore();
  const existing = store.files.get(path);
  if (existing) {
    store.totalFileBytes = Math.max(0, store.totalFileBytes - existing.bytes.byteLength);
    store.files.delete(path);
  }
}

function toPublicMessage(msg: DemoStoredMessage): ChatMessageDTO {
  return {
    id: msg.id,
    sessionId: msg.sessionId,
    sender: msg.sender,
    content: msg.content,
    attachmentUrl: msg.attachmentUrl,
    attachmentName: msg.attachmentName,
    attachmentType: msg.attachmentType,
    attachmentSize: msg.attachmentSize,
    status: msg.status,
    readAt: msg.readAt,
    createdAt: msg.createdAt,
  };
}

function toSessionDTO(session: DemoStoredSession): ChatSessionDTO {
  return {
    id: session.id,
    visitorName: session.visitorName,
    status: session.status,
    realtimeSecret: session.realtimeSecret,
    lastMessageAt: session.lastMessageAt.toISOString(),
    createdAt: session.createdAt.toISOString(),
    expiresAt: session.expiresAt.toISOString(),
    messages: session.messages.map(toPublicMessage),
  };
}

class DemoMemoryChatRepository implements ChatRepository {
  async createSession(params: CreateSessionParams): Promise<ChatSessionDTO> {
    const store = getDemoStore();
    const id = randomUUID();
    const now = new Date();

    const messages: DemoStoredMessage[] = [];
    if (params.initialMessage) {
      const msgId = randomUUID();
      messages.push({
        id: msgId,
        sessionId: id,
        sender: 'VISITOR',
        content: params.initialMessage,
        attachmentPath: null,
        attachmentUrl: null,
        attachmentName: null,
        attachmentType: null,
        attachmentSize: null,
        status: 'SENT',
        readAt: null,
        createdAt: now.toISOString(),
      });
    }

    const record: DemoStoredSession = {
      id,
      visitorName: params.visitorName,
      visitorTokenHash: params.visitorTokenHash,
      realtimeSecret: params.realtimeSecret,
      status: 'OPEN',
      kvkkNoticeAck: params.kvkkNoticeAck,
      kvkkAckAt: params.kvkkAckAt,
      policyVersion: params.policyVersion,
      expiresAt: params.expiresAt,
      lastMessageAt: now,
      createdAt: now,
      messages,
    };

    if (store.sessions.size >= MAX_DEMO_SESSIONS) {
      // Evict oldest session (and its demo files) to bound in-memory dev usage.
      const oldestKey = store.sessions.keys().next().value;
      if (oldestKey) {
        const oldest = store.sessions.get(oldestKey);
        if (oldest) {
          for (const msg of oldest.messages) {
            if (msg.attachmentPath) deleteDemoFile(msg.attachmentPath);
          }
        }
        store.sessions.delete(oldestKey);
      }
    }

    store.sessions.set(id, record);
    return toSessionDTO(record);
  }

  async getSessionByTokenHash(tokenHash: string): Promise<SessionWithAuthRecord | null> {
    const store = getDemoStore();
    for (const record of store.sessions.values()) {
      if (record.visitorTokenHash === tokenHash) {
        if (record.expiresAt.getTime() <= Date.now()) {
          return null;
        }
        return {
          visitorTokenHash: record.visitorTokenHash,
          session: toSessionDTO(record),
        };
      }
    }
    return null;
  }

  async getSessionById(sessionId: string): Promise<SessionWithAuthRecord | null> {
    const record = getDemoStore().sessions.get(sessionId);
    if (!record) return null;
    return {
      visitorTokenHash: record.visitorTokenHash,
      session: toSessionDTO(record),
    };
  }

  async listSessionsWithUnread(
    status?: ChatSessionStatus
  ): Promise<AdminChatSessionSummaryDTO[]> {
    const store = getDemoStore();
    const list = Array.from(store.sessions.values())
      .filter((s) => (status ? s.status === status : true))
      .sort((a, b) => b.lastMessageAt.getTime() - a.lastMessageAt.getTime());

    return list.map((s) => {
      const last = s.messages[s.messages.length - 1];
      const unreadCount = s.messages.filter(
        (m) => m.sender === 'VISITOR' && m.status === 'SENT'
      ).length;
      return {
        id: s.id,
        visitorName: s.visitorName,
        status: s.status,
        realtimeSecret: s.realtimeSecret,
        lastMessageAt: s.lastMessageAt.toISOString(),
        createdAt: s.createdAt.toISOString(),
        expiresAt: s.expiresAt.toISOString(),
        lastMessagePreview: last
          ? buildPreview(last.content, last.attachmentName)
          : '',
        lastMessageSender: last ? last.sender : null,
        unreadCount,
      };
    });
  }

  async createMessage(params: CreateMessageParams): Promise<{
    message: ChatMessageDTO;
    realtimeSecret: string;
  }> {
    const session = getDemoStore().sessions.get(params.sessionId);
    if (!session) {
      throw new Error('Chat session not found.');
    }

    const id = params.id ?? randomUUID();
    const now = new Date();
    const hasAttachment = Boolean(params.attachmentPath);

    const record: DemoStoredMessage = {
      id,
      sessionId: session.id,
      sender: params.sender,
      content: params.content,
      attachmentPath: params.attachmentPath ?? null,
      attachmentUrl: buildAttachmentUrl(id, hasAttachment),
      attachmentName: params.attachmentName ?? null,
      attachmentType: params.attachmentType ?? null,
      attachmentSize: params.attachmentSize ?? null,
      status: 'SENT',
      readAt: null,
      createdAt: now.toISOString(),
    };

    session.messages.push(record);
    session.lastMessageAt = now;

    return {
      message: toPublicMessage(record),
      realtimeSecret: session.realtimeSecret,
    };
  }

  async getMessageWithSession(messageId: string): Promise<MessageWithAuthRecord | null> {
    for (const session of getDemoStore().sessions.values()) {
      const msg = session.messages.find((m) => m.id === messageId);
      if (msg) {
        return {
          message: toPublicMessage(msg),
          attachmentPath: msg.attachmentPath,
          sessionId: session.id,
          sessionExpiresAt: session.expiresAt,
          realtimeSecret: session.realtimeSecret,
          visitorTokenHash: session.visitorTokenHash,
        };
      }
    }
    return null;
  }

  async markMessagesRead(
    sessionId: string,
    reader: ChatSender
  ): Promise<{ messageIds: string[]; readAt: string; realtimeSecret: string }> {
    const session = getDemoStore().sessions.get(sessionId);
    const now = new Date().toISOString();
    if (!session) {
      return { messageIds: [], readAt: now, realtimeSecret: '' };
    }

    const targetSender: ChatSender = reader === 'ADMIN' ? 'VISITOR' : 'ADMIN';
    const messageIds: string[] = [];

    for (const msg of session.messages) {
      if (msg.sender === targetSender && msg.status === 'SENT') {
        msg.status = 'READ';
        msg.readAt = now;
        messageIds.push(msg.id);
      }
    }

    return {
      messageIds,
      readAt: now,
      realtimeSecret: session.realtimeSecret,
    };
  }

  async updateSessionStatus(
    sessionId: string,
    status: ChatSessionStatus
  ): Promise<{ session: ChatSessionDTO; realtimeSecret: string } | null> {
    const session = getDemoStore().sessions.get(sessionId);
    if (!session) return null;
    session.status = status;
    return {
      session: toSessionDTO(session),
      realtimeSecret: session.realtimeSecret,
    };
  }

  async deleteSessionHard(
    sessionId: string
  ): Promise<{ deleted: boolean; attachmentPaths: string[]; realtimeSecret: string | null }> {
    const store = getDemoStore();
    const session = store.sessions.get(sessionId);
    if (!session) {
      return { deleted: false, attachmentPaths: [], realtimeSecret: null };
    }

    const attachmentPaths = session.messages
      .map((m) => m.attachmentPath)
      .filter((p): p is string => Boolean(p));

    for (const path of attachmentPaths) {
      deleteDemoFile(path);
    }

    store.sessions.delete(sessionId);
    return {
      deleted: true,
      attachmentPaths,
      realtimeSecret: session.realtimeSecret,
    };
  }

  async listSessionAttachmentPaths(sessionId: string): Promise<string[]> {
    const session = getDemoStore().sessions.get(sessionId);
    if (!session) return [];
    return session.messages
      .map((m) => m.attachmentPath)
      .filter((p): p is string => Boolean(p));
  }
}

export function getChatMode(): ChatMode {
  if (hasDatabaseUrl()) {
    return 'supabase';
  }
  return 'demo';
}

const demoRepo = new DemoMemoryChatRepository();

export function getChatRepository(): ChatRepository {
  const prisma = getPrismaClient();
  if (prisma) {
    return new PrismaChatRepository(prisma);
  }
  if (process.env.NODE_ENV !== 'production') {
    return demoRepo;
  }
  throw new Error('Database is not configured for live chat in production.');
}
