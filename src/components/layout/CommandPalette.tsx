'use client';

import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import * as Dialog from '@radix-ui/react-dialog';
import { Command } from 'cmdk';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  Code2,
  Compass,
  Copy,
  History,
  Keyboard,
  Languages,
  Search,
  Terminal,
} from 'lucide-react';
import { dispatchOpenShortcuts } from '@/components/lab/KeyboardShortcutsModal';
import { dispatchOpenTerminal } from '@/components/lab/TerminalOverlay';
import { getDictionary, localizeHref, switchLocalePath } from '@/lib/i18n';
import { SITE_CONFIG } from '@/lib/site-config';
import { isSafeInternalPath } from '@/lib/utils';
import type { Locale, SearchIndexItem } from '@/types/content';
import { dispatchOpenBookmarks } from './BookmarksDrawer';

export const OPEN_COMMAND_EVENT = 'cankoroot:open-command';

export function dispatchOpenCommand(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_COMMAND_EVENT));
  }
}

export interface CommandPaletteProps {
  locale: Locale;
  items: SearchIndexItem[];
}

export function CommandPalette({ locale, items }: CommandPaletteProps) {
  const [open, setOpen] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const copyTimerRef = React.useRef<number | null>(null);
  const router = useRouter();
  const pathname = usePathname() || `/${locale}`;
  const dict = getDictionary(locale);

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    const onCustomOpen = () => setOpen(true);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener(OPEN_COMMAND_EVENT, onCustomOpen);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener(OPEN_COMMAND_EVENT, onCustomOpen);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const navigate = (href: string) => {
    setOpen(false);
    if (!isSafeInternalPath(href)) {
      return;
    }
    router.push(href);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.email);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        copyTimerRef.current = null;
        setCopied(false);
      }, 1800);
    } catch {
      setCopied(false);
    }
  };

  const otherLocale: Locale = locale === 'tr' ? 'en' : 'tr';
  const projectItems = items.filter((item) => item.kind === 'project');
  const postItems = items.filter((item) => item.kind === 'post');
  const changelogItems = items.filter((item) => item.kind === 'changelog');

  const navItems = [
    { label: dict.nav.home, href: localizeHref(locale, '/') },
    { label: dict.nav.projects, href: localizeHref(locale, '/projeler') },
    { label: dict.nav.blog, href: localizeHref(locale, '/blog') },
    { label: dict.nav.changelog, href: localizeHref(locale, '/gunluk') },
    { label: dict.nav.cv, href: localizeHref(locale, '/cv') },
    { label: dict.nav.contact, href: localizeHref(locale, '/iletisim') },
    { label: dict.nav.privacy, href: localizeHref(locale, '/gizlilik') },
  ];

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[#0a0b0c]/82 backdrop-blur-sm" />
        <Dialog.Content
          data-lenis-prevent
          aria-describedby={undefined}
          className="fixed left-1/2 top-[12vh] z-50 w-[min(92vw,640px)] -translate-x-1/2 overflow-hidden rounded-[2px] border border-[#f0ede6]/20 bg-[#0e1013] shadow-[0_24px_80px_rgba(0,0,0,0.75)]"
        >
          <Dialog.Title className="sr-only">
            {dict.commandPalette.placeholder}
          </Dialog.Title>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[#ff4d00]/80"
          />
          <Command label={dict.commandPalette.placeholder} className="w-full">
            <div className="flex items-center gap-3 border-b border-[#f0ede6]/12 px-4 py-3">
              <Search className="h-4 w-4 shrink-0 text-[#ff4d00]" />
              <Command.Input
                placeholder={dict.commandPalette.placeholder}
                className="w-full bg-transparent font-mono text-xs text-[#f0ede6] placeholder:text-[#8a8984] focus:outline-none"
              />
              <kbd className="hidden rounded-[1px] border border-[#f0ede6]/16 px-1.5 py-0.5 font-mono text-[10px] text-[#8a8984] sm:inline-block">
                ESC
              </kbd>
            </div>

            <Command.List
              data-lenis-prevent
              className="max-h-[min(60vh,420px)] overflow-y-auto p-2"
            >
              <Command.Empty className="py-10 text-center font-mono text-xs text-[#8a8984] uppercase">
                {dict.commandPalette.empty}
              </Command.Empty>

              <Command.Group
                heading={dict.commandPalette.groups.navigation}
                className="mb-2 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.16em] [&_[cmdk-group-heading]]:text-[#8a8984]"
              >
                {navItems.map((item) => (
                  <Command.Item
                    key={item.href}
                    value={`nav ${item.label} ${item.href}`}
                    onSelect={() => navigate(item.href)}
                    className="flex cursor-pointer items-center justify-between rounded-[1px] border-l-2 border-transparent px-2.5 py-2 text-sm text-[#f0ede6]/90 transition-colors data-[selected=true]:border-[#ff4d00] data-[selected=true]:bg-[#181a1f] data-[selected=true]:text-[#f0ede6]"
                  >
                    <span className="flex items-center gap-2.5">
                      <Compass className="h-3.5 w-3.5 text-[#8a8984]" />
                      {item.label}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#ff4d00] opacity-70" />
                  </Command.Item>
                ))}
              </Command.Group>

              {projectItems.length > 0 ? (
                <Command.Group
                  heading={dict.commandPalette.groups.projects}
                  className="mb-2 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.16em] [&_[cmdk-group-heading]]:text-[#8a8984]"
                >
                  {projectItems.map((item) => (
                    <Command.Item
                      key={item.id}
                      value={`${item.title} ${item.subtitle} ${item.tags.join(' ')}`}
                      onSelect={() => navigate(item.href)}
                      className="flex cursor-pointer items-center justify-between gap-3 rounded-[1px] border-l-2 border-transparent px-2.5 py-2 text-sm text-[#f0ede6]/90 transition-colors data-[selected=true]:border-[#ff4d00] data-[selected=true]:bg-[#181a1f]"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <Code2 className="h-3.5 w-3.5 shrink-0 text-[#ff4d00]" />
                        <span className="truncate font-medium">{item.title}</span>
                      </span>
                      <span className="hidden shrink-0 font-mono text-[10px] text-[#8a8984] sm:inline">
                        {item.category}
                      </span>
                    </Command.Item>
                  ))}
                </Command.Group>
              ) : null}

              {postItems.length > 0 ? (
                <Command.Group
                  heading={dict.commandPalette.groups.posts}
                  className="mb-2 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.16em] [&_[cmdk-group-heading]]:text-[#8a8984]"
                >
                  {postItems.map((item) => (
                    <Command.Item
                      key={item.id}
                      value={`${item.title} ${item.subtitle} ${item.tags.join(' ')}`}
                      onSelect={() => navigate(item.href)}
                      className="flex cursor-pointer items-center justify-between gap-3 rounded-[1px] border-l-2 border-transparent px-2.5 py-2 text-sm text-[#f0ede6]/90 transition-colors data-[selected=true]:border-[#ff4d00] data-[selected=true]:bg-[#181a1f]"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <BookOpen className="h-3.5 w-3.5 shrink-0 text-[#8a8984]" />
                        <span className="truncate">{item.title}</span>
                      </span>
                      <span className="hidden shrink-0 font-mono text-[10px] text-[#8a8984] sm:inline">
                        {item.category}
                      </span>
                    </Command.Item>
                  ))}
                </Command.Group>
              ) : null}

              {changelogItems.length > 0 ? (
                <Command.Group
                  heading={dict.commandPalette.groups.changelog}
                  className="mb-2 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.16em] [&_[cmdk-group-heading]]:text-[#8a8984]"
                >
                  {changelogItems.slice(0, 4).map((item) => (
                    <Command.Item
                      key={item.id}
                      value={`${item.title} ${item.subtitle} ${item.tags.join(' ')}`}
                      onSelect={() => navigate(item.href)}
                      className="flex cursor-pointer items-center gap-2.5 rounded-[1px] border-l-2 border-transparent px-2.5 py-2 text-sm text-[#f0ede6]/90 transition-colors data-[selected=true]:border-[#ff4d00] data-[selected=true]:bg-[#181a1f]"
                    >
                      <History className="h-3.5 w-3.5 shrink-0 text-[#8a8984]" />
                      <span className="truncate">{item.title}</span>
                    </Command.Item>
                  ))}
                </Command.Group>
              ) : null}

              <Command.Group
                heading={dict.commandPalette.groups.actions}
                className="[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.16em] [&_[cmdk-group-heading]]:text-[#8a8984]"
              >
                <Command.Item
                  value={`bookmarks reading list okuma listesi ${dict.bookmarks.openDrawer}`}
                  onSelect={() => {
                    setOpen(false);
                    dispatchOpenBookmarks();
                  }}
                  className="flex cursor-pointer items-center justify-between gap-2.5 rounded-[1px] border-l-2 border-transparent px-2.5 py-2 text-sm text-[#f0ede6]/90 transition-colors data-[selected=true]:border-[#ff4d00] data-[selected=true]:bg-[#181a1f]"
                >
                  <span className="flex items-center gap-2.5">
                    <Bookmark className="h-3.5 w-3.5 text-[#ff4d00]" />
                    <span>{dict.bookmarks.openDrawer}</span>
                  </span>
                  <kbd className="font-mono text-[10px] text-[#8a8984]">B</kbd>
                </Command.Item>
                <Command.Item
                  value={`terminal shell console ${dict.lab.terminal.title}`}
                  onSelect={() => {
                    setOpen(false);
                    dispatchOpenTerminal();
                  }}
                  className="flex cursor-pointer items-center justify-between gap-2.5 rounded-[1px] border-l-2 border-transparent px-2.5 py-2 text-sm text-[#f0ede6]/90 transition-colors data-[selected=true]:border-[#ff4d00] data-[selected=true]:bg-[#181a1f]"
                >
                  <span className="flex items-center gap-2.5">
                    <Terminal className="h-3.5 w-3.5 text-[#ff4d00]" />
                    <span>{dict.lab.terminal.title}</span>
                  </span>
                  <kbd className="font-mono text-[10px] text-[#8a8984]">T</kbd>
                </Command.Item>
                <Command.Item
                  value={`shortcuts keyboard kısayollar ${dict.shortcuts.title}`}
                  onSelect={() => {
                    setOpen(false);
                    dispatchOpenShortcuts();
                  }}
                  className="flex cursor-pointer items-center justify-between gap-2.5 rounded-[1px] border-l-2 border-transparent px-2.5 py-2 text-sm text-[#f0ede6]/90 transition-colors data-[selected=true]:border-[#ff4d00] data-[selected=true]:bg-[#181a1f]"
                >
                  <span className="flex items-center gap-2.5">
                    <Keyboard className="h-3.5 w-3.5 text-[#8a8984]" />
                    <span>{dict.shortcuts.title}</span>
                  </span>
                  <kbd className="font-mono text-[10px] text-[#8a8984]">?</kbd>
                </Command.Item>
                <Command.Item
                  value={`language ${otherLocale} ${dict.commandPalette.switchToOtherLocale}`}
                  onSelect={() => navigate(switchLocalePath(pathname, otherLocale))}
                  className="flex cursor-pointer items-center gap-2.5 rounded-[1px] border-l-2 border-transparent px-2.5 py-2 text-sm text-[#f0ede6]/90 transition-colors data-[selected=true]:border-[#ff4d00] data-[selected=true]:bg-[#181a1f]"
                >
                  <Languages className="h-3.5 w-3.5 text-[#8a8984]" />
                  <span>{dict.commandPalette.switchToOtherLocale}</span>
                </Command.Item>
                <Command.Item
                  value={`email copy ${SITE_CONFIG.email}`}
                  onSelect={() => {
                    void handleCopyEmail();
                  }}
                  className="flex cursor-pointer items-center gap-2.5 rounded-[1px] border-l-2 border-transparent px-2.5 py-2 text-sm text-[#f0ede6]/90 transition-colors data-[selected=true]:border-[#ff4d00] data-[selected=true]:bg-[#181a1f]"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-[#ff4d00]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-[#8a8984]" />
                  )}
                  <span>
                    {copied
                      ? dict.commandPalette.emailCopied
                      : dict.commandPalette.copyEmail}
                  </span>
                </Command.Item>
              </Command.Group>
            </Command.List>
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
