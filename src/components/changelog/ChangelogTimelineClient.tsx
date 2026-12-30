'use client';

import * as React from 'react';
import { ChevronDown } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn, formatDate } from '@/lib/utils';
import type { ChangelogType, Locale, LocalizedChangelog } from '@/types/content';

const TYPES: Array<ChangelogType | 'ALL'> = [
  'ALL',
  'FEATURE',
  'IMPROVEMENT',
  'FIX',
  'LEARNING',
];

export interface ChangelogTimelineClientProps {
  locale: Locale;
  entries: LocalizedChangelog[];
}

export function ChangelogTimelineClient({
  locale,
  entries,
}: ChangelogTimelineClientProps) {
  const [selected, setSelected] = React.useState<ChangelogType | 'ALL'>('ALL');
  const [expanded, setExpanded] = React.useState<Record<string, boolean>>({});
  const [activeId, setActiveId] = React.useState<string>(entries[0]?.id ?? '');
  const dict = useLanguage().dict.changelog;

  const filtered = React.useMemo(() => {
    if (selected === 'ALL') {
      return entries;
    }
    return entries.filter((entry) => entry.type === selected);
  }, [entries, selected]);

  React.useEffect(() => {
    if (filtered.length === 0 || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const elements = filtered
      .map((entry) => document.getElementById(`release-${entry.version}`))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (obsEntries) => {
        for (const item of obsEntries) {
          if (item.isIntersecting) {
            const match = filtered.find(
              (entry) => `release-${entry.version}` === item.target.id
            );
            if (match) {
              setActiveId(match.id);
            }
          }
        }
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: 0.1 }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [filtered]);

  const activeEntry =
    filtered.find((entry) => entry.id === activeId) ?? filtered[0] ?? null;

  const toggle = (id: string) => {
    setExpanded((prev) => {
      const current = Object.hasOwn(prev, id) ? prev[id] : false;
      return { ...prev, [id]: !current };
    });
  };

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      {/* Sticky left version flight-recorder */}
      <aside className="lg:col-span-4">
        <div className="space-y-6 lg:sticky lg:top-28">
          <div className="border-b border-[#f0ede6]/12 pb-6">
            <p className="font-mono text-[10px] tracking-[0.18em] text-[#ff4d00] uppercase">
              {locale === 'tr' ? 'AKTİF SÜRÜM' : 'ACTIVE ENTRY'}
            </p>
            <p className="font-display mt-2 text-5xl font-medium tracking-[-0.04em] text-[#f0ede6] sm:text-6xl">
              {activeEntry?.version ?? '—'}
            </p>
            {activeEntry ? (
              <div className="mt-3 flex items-center gap-3 font-mono text-[11px] text-[#8a8984]">
                <time>{formatDate(activeEntry.releasedAt, locale)}</time>
                <span>/</span>
                <span>
                  {filtered.length}{' '}
                  {locale === 'tr' ? 'kayıt' : 'entries'}
                </span>
              </div>
            ) : null}
          </div>

          <div
            role="tablist"
            aria-label={dict.title}
            className="flex flex-wrap gap-2"
          >
            {TYPES.map((type) => {
              const active = selected === type;
              const label = type === 'ALL' ? dict.allFilter : dict.types[type];
              return (
                <button
                  key={type}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelected(type)}
                  className={cn(
                    'rounded-[2px] border px-3 py-1.5 font-mono text-[11px] tracking-[0.12em] uppercase transition-colors',
                    active
                      ? 'border-[#ff4d00] bg-[#ff4d00] font-semibold text-[#0a0b0c]'
                      : 'border-[#f0ede6]/14 bg-[#121316] text-[#8a8984] hover:border-[#f0ede6]/35 hover:text-[#f0ede6]'
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Right git-log entries */}
      <div className="lg:col-span-8">
        {filtered.length === 0 ? (
          <p className="py-16 text-center font-mono text-xs text-[#8a8984] uppercase">
            {dict.emptyState}
          </p>
        ) : (
          <div className="divide-y divide-[#f0ede6]/12 border-t border-[#f0ede6]/12">
            {filtered.map((entry) => {
              const isOpen = Object.hasOwn(expanded, entry.id)
                ? Boolean(expanded[entry.id])
                : false;
              const isActive = activeEntry?.id === entry.id;

              return (
                <article
                  key={entry.id}
                  id={`release-${entry.version}`}
                  className="scroll-mt-28 py-7"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className={cn(
                          'h-2 w-2',
                          isActive ? 'bg-[#ff4d00]' : 'bg-[#f0ede6]/30'
                        )}
                      />
                      <span className="font-mono text-xs font-medium text-[#ff4d00]">
                        {entry.version}
                      </span>
                      <Badge
                        variant={entry.type === 'FEATURE' ? 'signal' : 'bone'}
                      >
                        {dict.types[entry.type]}
                      </Badge>
                    </div>
                    <time className="font-mono text-[11px] text-[#8a8984]">
                      {formatDate(entry.releasedAt, locale)}
                    </time>
                  </div>

                  <h2 className="font-display mt-3 text-xl font-medium tracking-[-0.02em] text-[#f0ede6] sm:text-2xl">
                    {entry.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#8a8984]">
                    {entry.summary}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-2 font-mono text-[10px] tracking-[0.12em] text-[#8a8984] uppercase">
                      {entry.tags.map((tag) => (
                        <span key={tag}>#{tag}</span>
                      ))}
                    </div>

                    {entry.details ? (
                      <button
                        type="button"
                        onClick={() => toggle(entry.id)}
                        aria-expanded={isOpen}
                        className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.12em] text-[#ff4d00] uppercase transition-colors hover:text-[#f0ede6]"
                      >
                        <span>
                          {isOpen
                            ? locale === 'tr'
                              ? 'Gizle'
                              : 'Hide'
                            : locale === 'tr'
                              ? 'Teknik not'
                              : 'Tech note'}
                        </span>
                        <ChevronDown
                          className={cn(
                            'h-3.5 w-3.5 transition-transform',
                            isOpen ? 'rotate-180' : ''
                          )}
                        />
                      </button>
                    ) : null}
                  </div>

                  {entry.details && isOpen ? (
                    <div className="mt-4 border-l-2 border-[#ff4d00] bg-[#121316] px-4 py-3 text-sm leading-relaxed text-[#f0ede6]/85">
                      {entry.details}
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
