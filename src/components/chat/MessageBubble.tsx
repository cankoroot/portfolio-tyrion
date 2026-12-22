'use client';

import { Check, CheckCheck, Download, FileText, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ChatMessageDTO, ChatSender } from '@/types/chat';
import { isSafeAttachmentUrl } from './realtime-client';

const INLINE_IMAGE_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
]);

function formatFileSize(bytes: number | null): string {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatClock(iso: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getInitial(name: string | null | undefined, fallback: string): string {
  const cleaned = name?.trim();
  if (!cleaned) return fallback;
  const match = cleaned.match(/[\p{L}\p{N}]/u);
  return match ? match[0].toUpperCase() : fallback;
}

export interface MessageBubbleProps {
  message: ChatMessageDTO;
  viewerRole: ChatSender;
  visitorName?: string | null;
  sending?: boolean;
  onImageClick?: (url: string, name: string | null) => void;
  sentLabel: string;
  readLabel: string;
}

export function MessageBubble({
  message,
  viewerRole,
  visitorName,
  sending = false,
  onImageClick,
  sentLabel,
  readLabel,
}: MessageBubbleProps) {
  const isOwn = message.sender === viewerRole;
  const safeAttachmentUrl = isSafeAttachmentUrl(message.attachmentUrl)
    ? message.attachmentUrl
    : null;
  const isImage =
    Boolean(safeAttachmentUrl) &&
    INLINE_IMAGE_TYPES.has((message.attachmentType ?? '').toLowerCase());

  const senderLabel =
    message.sender === 'ADMIN'
      ? 'Burak "cankoroot" Yaldız'
      : visitorName?.trim() || 'Ziyaretçi';
  const avatarChar =
    message.sender === 'ADMIN' ? 'C' : getInitial(visitorName, 'Z');

  return (
    <div
      className={cn(
        'flex w-full',
        isOwn ? 'justify-end' : 'justify-start'
      )}
    >
      {isOwn ? (
        <div className="flex max-w-[82%] flex-col items-end sm:max-w-[70%]">
          <div className="w-fit max-w-full rounded-2xl rounded-tr-sm border border-[#f0ede6]/10 bg-[#1b1d22] px-4 py-3 text-sm leading-relaxed text-[#f0ede6]">
            {safeAttachmentUrl ? (
              isImage ? (
                <button
                  type="button"
                  onClick={() =>
                    onImageClick?.(safeAttachmentUrl, message.attachmentName)
                  }
                  className="mb-2 block overflow-hidden rounded-xl border border-[#f0ede6]/14 bg-[#0a0b0c] text-left transition-colors hover:border-[#ff4d00]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={safeAttachmentUrl}
                    alt={message.attachmentName ?? 'Image attachment'}
                    loading="lazy"
                    className="max-h-64 w-auto max-w-full object-contain"
                  />
                </button>
              ) : (
                <a
                  href={safeAttachmentUrl}
                  download={message.attachmentName ?? 'attachment'}
                  className="mb-2 flex items-center justify-between gap-3 rounded-xl border border-[#f0ede6]/14 bg-[#121316] px-3 py-2 text-xs text-[#f0ede6] transition-colors hover:border-[#ff4d00] hover:text-[#ff4d00]"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <FileText className="h-4 w-4 shrink-0 text-[#ff4d00]" />
                    <span className="truncate font-mono text-[11px]">
                      {message.attachmentName ?? 'attachment'}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2 font-mono text-[10px] text-[#8a8984]">
                    <span>{formatFileSize(message.attachmentSize)}</span>
                    <Download className="h-3.5 w-3.5" />
                  </span>
                </a>
              )
            ) : null}

            {message.content ? (
              <p className="whitespace-pre-wrap break-words">{message.content}</p>
            ) : null}
          </div>

          <div className="mt-1.5 flex items-center gap-1.5 px-1 font-mono text-[10px] text-[#8a8984]">
            <time>{formatClock(message.createdAt)}</time>
            <span aria-hidden="true">·</span>
            {sending ? (
              <Loader2 className="h-3 w-3 animate-spin text-[#8a8984]" />
            ) : message.status === 'READ' ? (
              <span className="inline-flex items-center gap-1 text-[#ff4d00]">
                <CheckCheck className="h-3.5 w-3.5" />
                <span>
                  {readLabel}
                  {message.readAt ? ` ${formatClock(message.readAt)}` : ''}
                </span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[#8a8984]">
                <Check className="h-3.5 w-3.5" />
                <span>{sentLabel}</span>
              </span>
            )}
          </div>
        </div>
      ) : (
        <div className="flex max-w-[88%] items-start gap-3 sm:max-w-[76%]">
          <div
            aria-hidden="true"
            className={cn(
              'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-semibold',
              message.sender === 'ADMIN'
                ? 'border-[#ff4d00]/50 bg-[#ff4d00] text-[#0a0b0c]'
                : 'border-[#f0ede6]/18 bg-[#181a1f] text-[#f0ede6]'
            )}
          >
            {avatarChar}
          </div>

          <div className="flex min-w-0 flex-col items-start">
            <div className="mb-1 flex items-center gap-2 px-0.5 text-[11px]">
              <span className="font-medium text-[#f0ede6]/90">{senderLabel}</span>
              <time className="font-mono text-[10px] text-[#8a8984]">
                {formatClock(message.createdAt)}
              </time>
            </div>

            <div className="w-fit max-w-full rounded-2xl rounded-tl-sm border border-[#f0ede6]/10 bg-[#121316] px-4 py-3 text-sm leading-relaxed text-[#f0ede6]/95">
              {safeAttachmentUrl ? (
                isImage ? (
                  <button
                    type="button"
                    onClick={() =>
                      onImageClick?.(safeAttachmentUrl, message.attachmentName)
                    }
                    className="mb-2 block overflow-hidden rounded-xl border border-[#f0ede6]/14 bg-[#0a0b0c] text-left transition-colors hover:border-[#ff4d00]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={safeAttachmentUrl}
                      alt={message.attachmentName ?? 'Image attachment'}
                      loading="lazy"
                      className="max-h-64 w-auto max-w-full object-contain"
                    />
                  </button>
                ) : (
                  <a
                    href={safeAttachmentUrl}
                    download={message.attachmentName ?? 'attachment'}
                    className="mb-2 flex items-center justify-between gap-3 rounded-xl border border-[#f0ede6]/14 bg-[#181a1f] px-3 py-2 text-xs text-[#f0ede6] transition-colors hover:border-[#ff4d00] hover:text-[#ff4d00]"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <FileText className="h-4 w-4 shrink-0 text-[#ff4d00]" />
                      <span className="truncate font-mono text-[11px]">
                        {message.attachmentName ?? 'attachment'}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2 font-mono text-[10px] text-[#8a8984]">
                      <span>{formatFileSize(message.attachmentSize)}</span>
                      <Download className="h-3.5 w-3.5" />
                    </span>
                  </a>
                )
              ) : null}

              {message.content ? (
                <p className="whitespace-pre-wrap break-words">{message.content}</p>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
