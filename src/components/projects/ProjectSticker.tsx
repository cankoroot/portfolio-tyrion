'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import type { ProjectStickerColor } from '@/types/content';

const COLOR_STYLES: Record<ProjectStickerColor, string> = {
  signal: 'border-[#0a0b0c] bg-[#ff4d00] text-[#0a0b0c] shadow-[2px_2px_0px_#0a0b0c]',
  amber: 'border-[#0a0b0c] bg-[#ffd400] text-[#0a0b0c] shadow-[2px_2px_0px_#0a0b0c]',
  bone: 'border-[#0a0b0c] bg-[#f0ede6] text-[#0a0b0c] shadow-[2px_2px_0px_#ff4d00]',
  emerald: 'border-[#0a0b0c] bg-[#22c55e] text-[#0a0b0c] shadow-[2px_2px_0px_#0a0b0c]',
};

export function ProjectSticker({
  text,
  color = 'amber',
  className,
}: {
  text: string;
  color?: ProjectStickerColor;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 -rotate-2 items-center rounded-[1px] border px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.1em] uppercase transition-transform duration-200 hover:rotate-0',
        COLOR_STYLES[color] ?? COLOR_STYLES.amber,
        className
      )}
    >
      {text}
    </span>
  );
}
