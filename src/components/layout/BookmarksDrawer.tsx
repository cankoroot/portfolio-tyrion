'use client';

import * as React from 'react';
import Link from 'next/link';
import * as Dialog from '@radix-ui/react-dialog';
import { BookOpen, Bookmark, Code2, Trash2, X } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { useBookmarks } from '@/hooks/useBookmarks';
import { getDictionary } from '@/lib/i18n';
import { formatDate } from '@/lib/utils';
import type { Locale } from '@/types/content';

export const OPEN_BOOKMARKS_EVENT = 'cankoroot:open-bookmarks';

export function dispatchOpenBookmarks(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_BOOKMARKS_EVENT));
  }
}

export function BookmarksDrawer({ locale }: { locale: Locale }) {
  const [open, setOpen] = React.useState(false);
  const { bookmarks, removeBookmark, clearBookmarks } = useBookmarks();
  const dict = getDictionary(locale).bookmarks;

  React.useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_BOOKMARKS_EVENT, onOpen);
    return () => {
      window.removeEventListener(OPEN_BOOKMARKS_EVENT, onOpen);
    };
  }, []);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="no-print fixed inset-0 z-[71] bg-[#0a0b0c]/72 backdrop-blur-sm" />
        <Dialog.Content
          aria-describedby={undefined}
          className="no-print fixed inset-y-0 right-0 z-[72] flex h-full w-full max-w-md flex-col border-l border-[#f0ede6]/18 bg-[#0e1013] shadow-2xl focus:outline-none"
        >
          <div className="flex items-center justify-between border-b border-[#f0ede6]/12 px-5 py-4">
            <div>
              <p className="font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
                {dict.drawerEyebrow}
              </p>
              <Dialog.Title className="font-display mt-0.5 flex items-center gap-2 text-lg font-semibold text-[#f0ede6]">
                <Bookmark className="h-4 w-4 text-[#ff4d00]" />
                <span>{dict.drawerTitle}</span>
                <span className="font-mono text-xs font-normal text-[#8a8984]">
                  ({bookmarks.length})
                </span>
              </Dialog.Title>
            </div>

            <Dialog.Close asChild>
              <button
                type="button"
                aria-label={locale === 'tr' ? 'Okuma listesini kapat' : 'Close reading list'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#f0ede6]/16 text-[#8a8984] transition-colors hover:border-[#ff4d00] hover:text-[#ff4d00]"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          <div data-lenis-prevent className="flex-1 overflow-y-auto p-5">
            {bookmarks.length === 0 ? (
              <EmptyState
                code="LIST // EMPTY"
                icon={Bookmark}
                title={dict.emptyTitle}
                description={dict.emptyBody}
                className="min-h-[240px]"
              />
            ) : (
              <ul className="divide-y divide-[#f0ede6]/10 border-y border-[#f0ede6]/10">
                {bookmarks.map((item) => (
                  <li
                    key={`${item.kind}:${item.slug}`}
                    className="flex items-start justify-between gap-3 py-3.5"
                  >
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="group min-w-0 flex-1"
                    >
                      <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.12em] text-[#8a8984] uppercase">
                        {item.kind === 'project' ? (
                          <Code2 className="h-3 w-3 text-[#ff4d00]" />
                        ) : (
                          <BookOpen className="h-3 w-3 text-[#f0ede6]/70" />
                        )}
                        <span>{item.kind}</span>
                        <span>·</span>
                        <time>{formatDate(item.savedAt, locale)}</time>
                      </div>
                      <p className="font-display mt-1 truncate text-sm font-medium text-[#f0ede6] transition-colors group-hover:text-[#ff4d00]">
                        {item.title}
                      </p>
                    </Link>

                    <button
                      type="button"
                      onClick={() => removeBookmark(item.kind, item.slug)}
                      aria-label={`${dict.remove}: ${item.title}`}
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[2px] border border-[#f0ede6]/12 text-[#8a8984] transition-colors hover:border-[#ff4d00] hover:text-[#ff4d00]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="space-y-3 border-t border-[#f0ede6]/12 bg-[#0a0b0c] px-5 py-4">
            <p className="font-mono text-[10px] leading-relaxed text-[#8a8984]">
              {dict.localOnlyNote}
            </p>
            {bookmarks.length > 0 ? (
              <button
                type="button"
                onClick={clearBookmarks}
                className="inline-flex w-full items-center justify-center gap-2 rounded-[2px] border border-[#ff4d00]/50 bg-[#121316] px-3 py-2 font-mono text-[11px] font-medium tracking-[0.12em] text-[#ff4d00] uppercase transition-colors hover:bg-[#ff4d00] hover:text-[#0a0b0c]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{dict.clearAll}</span>
              </button>
            ) : null}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
