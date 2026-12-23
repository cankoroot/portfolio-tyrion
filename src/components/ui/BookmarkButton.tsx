'use client';

import * as React from 'react';
import { Bookmark } from 'lucide-react';
import { useBookmarks } from '@/hooks/useBookmarks';
import { getDictionary } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { Locale } from '@/types/content';

export interface BookmarkButtonProps {
  locale: Locale;
  kind: 'project' | 'post';
  slug: string;
  title: string;
  href: string;
  compact?: boolean;
  className?: string;
}

export function BookmarkButton({
  locale,
  kind,
  slug,
  title,
  href,
  compact = false,
  className,
}: BookmarkButtonProps) {
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const dict = getDictionary(locale).bookmarks;
  const saved = isBookmarked(kind, slug);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    toggleBookmark({ kind, slug, title, href });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={saved}
      aria-label={`${saved ? dict.saved : dict.save}: ${title}`}
      title={saved ? dict.saved : dict.save}
      className={cn(
        'no-print inline-flex items-center justify-center gap-1.5 rounded-[2px] border font-mono text-[10px] font-medium tracking-[0.12em] uppercase transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#ff4d00]',
        compact ? 'h-8 w-8 p-0' : 'h-8 px-2.5',
        saved
          ? 'border-[#ff4d00] bg-[#ff4d00]/14 text-[#ff4d00]'
          : 'border-[#f0ede6]/18 bg-[#121316] text-[#8a8984] hover:border-[#f0ede6]/40 hover:text-[#f0ede6]',
        className
      )}
    >
      <Bookmark
        className="h-3.5 w-3.5 shrink-0"
        fill={saved ? 'currentColor' : 'none'}
      />
      {compact ? null : <span>{saved ? dict.saved : dict.save}</span>}
    </button>
  );
}
