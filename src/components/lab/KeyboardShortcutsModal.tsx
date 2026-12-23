'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import * as Dialog from '@radix-ui/react-dialog';
import { Keyboard, X } from 'lucide-react';
import { dispatchOpenBookmarks } from '@/components/layout/BookmarksDrawer';
import { getDictionary, localizeHref } from '@/lib/i18n';
import type { Locale } from '@/types/content';

export const OPEN_SHORTCUTS_EVENT = 'cankoroot:open-shortcuts';

export function dispatchOpenShortcuts(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_SHORTCUTS_EVENT));
  }
}

function isEditableOrDialog(target: EventTarget | null): boolean {
  if (target instanceof Element) {
    if (
      target.closest(
        'input, textarea, select, [contenteditable="true"], [role="dialog"]'
      )
    ) {
      return true;
    }
  }
  return Boolean(document.querySelector('[role="dialog"]'));
}

export function KeyboardShortcutsModal({ locale }: { locale: Locale }) {
  const router = useRouter();
  const dict = getDictionary(locale).shortcuts;
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const onOpen = () => setOpen(true);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }

      const key = event.key;
      if (key === '?') {
        if (
          event.target instanceof Element &&
          event.target.closest('input, textarea, select, [contenteditable="true"]')
        ) {
          return;
        }
        if (!open && document.querySelector('[role="dialog"]')) {
          return;
        }
        event.preventDefault();
        setOpen((prev) => !prev);
        return;
      }

      if (isEditableOrDialog(event.target)) {
        return;
      }

      switch (key.toLowerCase()) {
        case '1':
          router.push(localizeHref(locale, '/'));
          return;
        case '2':
          router.push(localizeHref(locale, '/projeler'));
          return;
        case '3':
          router.push(localizeHref(locale, '/blog'));
          return;
        case '4':
          router.push(localizeHref(locale, '/gunluk'));
          return;
        case '5':
          router.push(localizeHref(locale, '/iletisim'));
          return;
        case 'c':
          router.push(localizeHref(locale, '/iletisim#live-chat'));
          return;
        case 'b':
          event.preventDefault();
          dispatchOpenBookmarks();
          return;
        default:
          return;
      }
    };

    window.addEventListener(OPEN_SHORTCUTS_EVENT, onOpen);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener(OPEN_SHORTCUTS_EVENT, onOpen);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [locale, router, open]);

  const groups = [
    {
      title: dict.groups.navigation,
      rows: [
        { keys: ['1'], label: dict.items.goHome },
        { keys: ['2'], label: dict.items.goProjects },
        { keys: ['3'], label: dict.items.goBlog },
        { keys: ['4'], label: locale === 'tr' ? 'Günlük' : 'Changelog' },
        { keys: ['5'], label: dict.items.goContact },
        {
          keys: ['C'],
          label: locale === 'tr' ? 'Canlı Sohbete Git' : 'Jump to Live Chat',
        },
      ],
    },
    {
      title: dict.groups.tools,
      rows: [
        { keys: ['Ctrl', 'K'], label: dict.items.commandPalette },
        { keys: ['T'], label: dict.items.terminal },
        { keys: ['B'], label: dict.items.bookmarks },
        { keys: ['?'], label: dict.items.shortcuts },
        { keys: ['Esc'], label: dict.items.escape },
      ],
    },
  ];

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="no-print fixed inset-0 z-[73] bg-[#0a0b0c]/75 backdrop-blur-sm" />
        <Dialog.Content
          aria-describedby={undefined}
          className="no-print fixed left-1/2 top-1/2 z-[74] w-[min(94vw,576px)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[2px] border border-[#f0ede6]/22 bg-[#0e1013] shadow-2xl focus:outline-none"
        >
          <div className="flex items-center justify-between border-b border-[#f0ede6]/12 bg-[#121316] px-5 py-3.5">
            <div>
              <p className="font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
                {dict.eyebrow}
              </p>
              <Dialog.Title className="font-display mt-0.5 flex items-center gap-2 text-lg font-semibold text-[#f0ede6]">
                <Keyboard className="h-4 w-4 text-[#ff4d00]" />
                <span>{dict.title}</span>
              </Dialog.Title>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label={dict.close}
                className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#f0ede6]/16 text-[#8a8984] transition-colors hover:border-[#ff4d00] hover:text-[#ff4d00]"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          <div className="grid gap-6 p-5 sm:grid-cols-2">
            {groups.map((group) => (
              <div key={group.title} className="space-y-3">
                <p className="font-mono text-[10px] tracking-[0.16em] text-[#8a8984] uppercase">
                  {group.title}
                </p>
                <ul className="divide-y divide-[#f0ede6]/8 border-t border-[#f0ede6]/10">
                  {group.rows.map((row) => (
                    <li
                      key={row.label}
                      className="flex items-center justify-between gap-3 py-2 text-xs text-[#f0ede6]/88"
                    >
                      <span>{row.label}</span>
                      <span className="flex shrink-0 items-center gap-1">
                        {row.keys.map((k) => (
                          <kbd
                            key={k}
                            className="rounded-[1px] border border-[#f0ede6]/20 bg-[#121316] px-1.5 py-0.5 font-mono text-[10px] text-[#ff4d00]"
                          >
                            {k}
                          </kbd>
                        ))}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
