'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bookmark, Keyboard, Menu, Search, X } from 'lucide-react';
import { RolloverText } from '@/components/animations/RolloverText';
import { dispatchOpenShortcuts } from '@/components/lab/KeyboardShortcutsModal';
import { useBookmarks } from '@/hooks/useBookmarks';
import { getDictionary, localizeHref } from '@/lib/i18n';
import { SITE_CONFIG } from '@/lib/site-config';
import { cn } from '@/lib/utils';
import type { Locale } from '@/types/content';
import { dispatchOpenBookmarks } from './BookmarksDrawer';
import { dispatchOpenCommand } from './CommandPalette';
import { LanguageSwitcher } from './LanguageSwitcher';

export function Navbar({ locale }: { locale: Locale }) {
  const pathname = usePathname() || `/${locale}`;
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const { count } = useBookmarks();
  const dict = getDictionary(locale);

  const navLinks = [
    { href: localizeHref(locale, '/projeler'), label: dict.nav.projects },
    { href: localizeHref(locale, '/blog'), label: dict.nav.blog },
    { href: localizeHref(locale, '/gunluk'), label: dict.nav.changelog },
    { href: localizeHref(locale, '/cv'), label: dict.nav.cv },
    { href: localizeHref(locale, '/iletisim'), label: dict.nav.contact },
  ];

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="no-print fixed inset-x-0 top-0 z-40 border-b border-[#f0ede6]/10 bg-[#0a0b0c]/88 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href={localizeHref(locale, '/')}
          prefetch={true}
          className="inline-flex items-center gap-2.5 font-mono text-xs font-medium tracking-[0.14em] text-[#f0ede6] uppercase transition-colors hover:text-[#ff4d00]"
        >
          <span aria-hidden="true" className="h-2 w-2 bg-[#ff4d00]" />
          <span>{SITE_CONFIG.handle}</span>
          <span className="hidden text-[#8a8984] sm:inline">{'// 01'}</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          {navLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                prefetch={true}
                className={cn(
                  'relative py-4 font-mono text-[11px] tracking-[0.14em] uppercase transition-colors',
                  active ? 'text-[#f0ede6]' : 'text-[#8a8984] hover:text-[#f0ede6]'
                )}
              >
                <RolloverText>{link.label}</RolloverText>
                {active ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#ff4d00]"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={dispatchOpenBookmarks}
            aria-label={dict.bookmarks.openDrawer}
            className="relative inline-flex h-8 items-center gap-1.5 rounded-[2px] border border-[#f0ede6]/16 bg-[#121316] px-2 font-mono text-[10px] text-[#8a8984] transition-colors hover:border-[#ff4d00] hover:text-[#f0ede6]"
          >
            <Bookmark
              className={cn('h-3.5 w-3.5', count > 0 && 'text-[#ff4d00]')}
              fill={count > 0 ? 'currentColor' : 'none'}
            />
            {count > 0 ? (
              <span className="text-[#ff4d00]">{count}</span>
            ) : null}
          </button>

          <button
            type="button"
            onClick={dispatchOpenCommand}
            className="hidden h-8 items-center gap-2 rounded-[2px] border border-[#f0ede6]/16 bg-[#121316] px-2.5 font-mono text-[10px] tracking-[0.1em] text-[#8a8984] uppercase transition-colors hover:border-[#ff4d00] hover:text-[#f0ede6] sm:inline-flex"
            aria-label={dict.nav.commandHint}
          >
            <Search className="h-3 w-3" />
            <span className="hidden lg:inline">{dict.nav.commandHint}</span>
            <kbd className="border-l border-[#f0ede6]/12 pl-2 font-mono text-[10px] text-[#f0ede6]/70">
              ⌘K
            </kbd>
          </button>

          <LanguageSwitcher locale={locale} className="hidden sm:inline-flex" />

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#f0ede6]/16 bg-[#121316] text-[#f0ede6] transition-colors hover:border-[#ff4d00] hover:text-[#ff4d00] md:hidden"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? dict.nav.closeMenu : dict.nav.openMenu}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div
          data-lenis-prevent
          className="border-t border-[#f0ede6]/12 bg-[#0a0b0c] px-4 py-5 md:hidden"
        >
          <nav className="flex flex-col divide-y divide-[#f0ede6]/8" aria-label="Mobile">
            <Link
              href={localizeHref(locale, '/')}
              prefetch={true}
              onClick={() => setMobileOpen(false)}
              className="py-3 font-mono text-xs tracking-[0.14em] text-[#f0ede6] uppercase"
            >
              {dict.nav.home}
            </Link>
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                prefetch={true}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'py-3 font-mono text-xs tracking-[0.14em] uppercase',
                  isActive(link.href) ? 'text-[#ff4d00]' : 'text-[#8a8984]'
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#f0ede6]/12 pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  dispatchOpenCommand();
                }}
                className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#f0ede6]/16 bg-[#121316] px-2.5 py-1.5 font-mono text-[10px] tracking-[0.12em] text-[#f0ede6] uppercase"
              >
                <Search className="h-3 w-3 text-[#ff4d00]" />
                {dict.nav.commandHint}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  dispatchOpenBookmarks();
                }}
                className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#f0ede6]/16 bg-[#121316] px-2.5 py-1.5 font-mono text-[10px] tracking-[0.12em] text-[#f0ede6] uppercase"
              >
                <Bookmark className="h-3 w-3 text-[#ff4d00]" />
                {`${dict.bookmarks.openDrawer}${count > 0 ? ` (${count})` : ''}`}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  dispatchOpenShortcuts();
                }}
                className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#f0ede6]/16 bg-[#121316] px-2.5 py-1.5 font-mono text-[10px] tracking-[0.12em] text-[#8a8984] uppercase"
              >
                <Keyboard className="h-3 w-3" />
                <span>?</span>
              </button>
            </div>
            <LanguageSwitcher locale={locale} />
          </div>
        </div>
      ) : null}
    </header>
  );
}
