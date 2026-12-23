'use client';

import { Keyboard } from 'lucide-react';
import { dispatchOpenShortcuts } from '@/components/lab/KeyboardShortcutsModal';

export function FooterShortcutsTrigger({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={dispatchOpenShortcuts}
      aria-label={label}
      className="no-print inline-flex items-center gap-1.5 rounded-[2px] border border-[#f0ede6]/16 bg-[#121316] px-2 py-0.5 font-mono text-[10px] tracking-[0.12em] text-[#8a8984] uppercase transition-colors hover:border-[#ff4d00] hover:text-[#ff4d00]"
    >
      <Keyboard className="h-3 w-3" />
      <kbd>?</kbd>
    </button>
  );
}
