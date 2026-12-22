export type ChatSessionStatus = 'OPEN' | 'ARCHIVED';

export type ChatSender = 'VISITOR' | 'ADMIN';

export type ChatMessageStatus = 'SENT' | 'READ';

export type ChatMode = 'supabase' | 'demo';

export interface ChatMessageDTO {
  id: string;
  sessionId: string;
  sender: ChatSender;
  content: string | null;
  attachmentUrl: string | null;
  attachmentName: string | null;
  attachmentType: string | null;
  attachmentSize: number | null;
  status: ChatMessageStatus;
  readAt: string | null;
  createdAt: string;
}

export interface ChatSessionDTO {
  id: string;
  visitorName: string | null;
  status: ChatSessionStatus;
  realtimeSecret: string;
  lastMessageAt: string;
  createdAt: string;
  expiresAt: string;
  messages: ChatMessageDTO[];
}

export interface AdminChatSessionSummaryDTO {
  id: string;
  visitorName: string | null;
  status: ChatSessionStatus;
  realtimeSecret: string;
  lastMessageAt: string;
  createdAt: string;
  expiresAt: string;
  lastMessagePreview: string;
  lastMessageSender: ChatSender | null;
  unreadCount: number;
}

export type ChatBroadcastEvent =
  | {
      type: 'new_message';
      payload: {
        message: ChatMessageDTO;
      };
    }
  | {
      type: 'messages_read';
      payload: {
        sessionId: string;
        reader: ChatSender;
        messageIds: string[];
        readAt: string;
      };
    }
  | {
      type: 'typing';
      payload: {
        sessionId: string;
        sender: ChatSender;
        isTyping: boolean;
      };
    }
  | {
      type: 'session_status';
      payload: {
        sessionId: string;
        status: ChatSessionStatus;
      };
    }
  | {
      type: 'session_deleted';
      payload: {
        sessionId: string;
      };
    };

export interface AdminAuthContext {
  authorized: boolean;
  mode: 'supabase' | 'demo' | 'locked';
  email: string | null;
  reason?: string;
}

export interface AdminAuthActionState {
  status: 'idle' | 'error';
  message?: string;
}
