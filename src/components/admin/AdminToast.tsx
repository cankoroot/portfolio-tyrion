'use client';

import * as React from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface AdminToastState {
  kind: 'ok' | 'err';
  text: string;
}

export function AdminToast({
  toast,
  onClose,
}: {
  toast: AdminToastState | null;
  onClose: () => void;
}) {
  React.useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(onClose, 3200);
    return () => window.clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'fixed right-4 bottom-4 z-[80] flex max-w-sm items-center gap-3 rounded-[2px] border bg-[#121316] px-4 py-3 shadow-2xl',
        toast.kind === 'ok'
          ? 'border-[#22c55e]/55 text-[#f0ede6]'
          : 'border-[#ff4d00] text-[#f0ede6]'
      )}
    >
      {toast.kind === 'ok' ? (
        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#22c55e]" />
      ) : (
        <AlertCircle className="h-4 w-4 shrink-0 text-[#ff4d00]" />
      )}
      <span className="font-mono text-xs leading-snug">{toast.text}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Bildirimi kapat"
        className="ml-1 shrink-0 rounded-[1px] p-1 text-[#8a8984] transition-colors hover:text-[#f0ede6] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#ff4d00]"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
