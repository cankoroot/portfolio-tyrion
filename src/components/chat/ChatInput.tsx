'use client';

import * as React from 'react';
import { ArrowUp, FileText, Loader2, Plus, X } from 'lucide-react';
import { cn } from '@/lib/utils';

const ACCEPT_ATTR = '.png,.jpg,.jpeg,.webp,.gif,.pdf,.txt,.md,.zip';
const ALLOWED_EXTENSIONS = new Set([
  'png',
  'jpg',
  'jpeg',
  'webp',
  'gif',
  'pdf',
  'txt',
  'md',
  'zip',
]);
const MAX_BYTES = 10 * 1024 * 1024;

export interface ChatInputProps {
  placeholder: string;
  sendLabel: string;
  attachLabel: string;
  uploadingLabel: string;
  fileHint: string;
  fileErrorMessage: string;
  disabled?: boolean;
  sending?: boolean;
  uploading?: boolean;
  draft?: string;
  onDraftChange?: (next: string) => void;
  textareaRef?: React.RefObject<HTMLTextAreaElement | null>;
  ariaDescribedBy?: string;
  topSlot?: React.ReactNode;
  onBeforeSubmit?: () => boolean;
  onSendText: (text: string) => Promise<void> | void;
  onSendFile: (file: File, caption: string) => Promise<void> | void;
  onTyping?: (isTyping: boolean) => void;
}

function isAllowedClientFile(file: File): boolean {
  if (file.size <= 0 || file.size > MAX_BYTES) return false;
  const parts = file.name.toLowerCase().split('.');
  if (parts.length < 2) return false;
  const ext = parts[parts.length - 1];
  return ALLOWED_EXTENSIONS.has(ext);
}

export function ChatInput({
  placeholder,
  sendLabel,
  attachLabel,
  uploadingLabel,
  fileHint,
  fileErrorMessage,
  disabled = false,
  sending = false,
  uploading = false,
  draft,
  onDraftChange,
  textareaRef,
  ariaDescribedBy,
  topSlot,
  onBeforeSubmit,
  onSendText,
  onSendFile,
  onTyping,
}: ChatInputProps) {
  const [internalText, setInternalText] = React.useState('');
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [dragActive, setDragActive] = React.useState(false);
  const [fileError, setFileError] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const internalTextareaRef = React.useRef<HTMLTextAreaElement | null>(null);
  const activeTextareaRef = textareaRef ?? internalTextareaRef;
  const lastTypingEmitRef = React.useRef(0);
  const stopTypingTimerRef = React.useRef<number | null>(null);

  const value = draft !== undefined ? draft : internalText;
  const setValue = React.useCallback(
    (next: string) => {
      if (onDraftChange) {
        onDraftChange(next);
      } else {
        setInternalText(next);
      }
    },
    [onDraftChange]
  );

  // Auto-grow textarea height smoothly up to max-h-36 (144px)
  React.useEffect(() => {
    const el = activeTextareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 144)}px`;
  }, [value, activeTextareaRef]);

  React.useEffect(() => {
    return () => {
      if (stopTypingTimerRef.current !== null) {
        window.clearTimeout(stopTypingTimerRef.current);
      }
    };
  }, []);

  const signalTyping = (next: string) => {
    if (!onTyping) return;
    const now = Date.now();
    if (next.trim().length > 0 && now - lastTypingEmitRef.current > 1500) {
      lastTypingEmitRef.current = now;
      onTyping(true);
    }
    if (stopTypingTimerRef.current !== null) {
      window.clearTimeout(stopTypingTimerRef.current);
    }
    stopTypingTimerRef.current = window.setTimeout(() => {
      onTyping(false);
    }, 2500);
  };

  const attachCandidate = (file: File | undefined | null) => {
    if (!file) return;
    if (!isAllowedClientFile(file)) {
      setFileError(fileErrorMessage);
      return;
    }
    setFileError(null);
    setSelectedFile(file);
  };

  const submit = async () => {
    if (disabled || sending || uploading) return;
    const trimmed = value.trim();
    if (!trimmed && !selectedFile) return;

    // Allow parent guard (e.g. KVKK pre-check before first message) without losing draft/file.
    if (onBeforeSubmit && !onBeforeSubmit()) {
      return;
    }

    if (selectedFile) {
      const fileToSend = selectedFile;
      setSelectedFile(null);
      setValue('');
      onTyping?.(false);
      await onSendFile(fileToSend, trimmed);
      return;
    }

    setValue('');
    onTyping?.(false);
    await onSendText(trimmed);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);
    if (disabled || uploading) return;
    const dropped = event.dataTransfer.files?.[0];
    attachCandidate(dropped);
  };

  const canSend =
    !disabled && !sending && !uploading && (Boolean(value.trim()) || Boolean(selectedFile));

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setDragActive(true);
      }}
      onDragLeave={() => setDragActive(false)}
      onDrop={handleDrop}
      className="mx-auto w-full max-w-3xl"
    >
      {selectedFile ? (
        <div className="mb-2.5 flex w-fit max-w-full items-center gap-2.5 rounded-full border border-[#ff4d00]/45 bg-[#15171c] py-1.5 pl-3 pr-2 font-mono text-[11px] text-[#f0ede6]">
          <FileText className="h-3.5 w-3.5 shrink-0 text-[#ff4d00]" />
          <span className="truncate">
            {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
          </span>
          <button
            type="button"
            onClick={() => setSelectedFile(null)}
            aria-label="Remove attachment"
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[#8a8984] transition-colors hover:bg-[#1f2229] hover:text-[#ff4d00]"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      ) : null}

      {fileError ? (
        <p className="mb-2 px-3 font-mono text-[11px] text-[#ff4d00]">
          {fileError}
        </p>
      ) : null}

      {topSlot}

      <div
        className={cn(
          'flex items-end gap-2 rounded-3xl border bg-[#15171c] px-3 py-2.5 shadow-[0_14px_40px_rgba(0,0,0,0.45)] transition-colors focus-within:border-[#ff4d00]/55',
          dragActive ? 'border-[#ff4d00] bg-[#1a1d24]' : 'border-[#f0ede6]/12'
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPT_ATTR}
          className="hidden"
          onChange={(e) => {
            attachCandidate(e.target.files?.[0]);
            e.target.value = '';
          }}
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled || uploading}
          aria-label={attachLabel}
          title={fileHint}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#f0ede6]/12 bg-[#1c1f26] text-[#f0ede6] transition-colors hover:border-[#ff4d00]/60 hover:text-[#ff4d00] disabled:opacity-40"
        >
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin text-[#ff4d00]" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
        </button>

        <textarea
          ref={activeTextareaRef}
          value={value}
          disabled={disabled || uploading}
          rows={1}
          placeholder={uploading ? uploadingLabel : placeholder}
          aria-describedby={ariaDescribedBy}
          onChange={(e) => {
            setValue(e.target.value);
            signalTyping(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              void submit();
            }
          }}
          className="max-h-36 min-h-[36px] flex-1 resize-none bg-transparent py-1.5 text-sm leading-relaxed text-[#f0ede6] placeholder:text-[#8a8984] focus:outline-none disabled:opacity-45"
        />

        <button
          type="button"
          disabled={!canSend}
          onClick={() => void submit()}
          aria-label={sendLabel}
          className={cn(
            'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors',
            canSend
              ? 'bg-[#ff4d00] text-[#0a0b0c] hover:bg-[#f0ede6]'
              : 'bg-[#22252c] text-[#8a8984]/60'
          )}
        >
          {sending || uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ArrowUp className="h-4 w-4 stroke-[2.25]" />
          )}
        </button>
      </div>
    </div>
  );
}
