'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, ArrowUpRight, Search } from 'lucide-react';
import { ShaderImage } from '@/components/3d/ShaderImage';
import { BookmarkButton } from '@/components/ui/BookmarkButton';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/EmptyState';
import { HardwareModule } from '@/components/ui/hardware-module';
import { useLanguage } from '@/contexts/LanguageContext';
import { localizeHref } from '@/lib/i18n';
import { cn, safeMediaPath } from '@/lib/utils';
import type { Locale, LocalizedProject, ProjectCategory } from '@/types/content';
import { ProjectIndexPortal } from './ProjectIndexPortal';
import { ProjectSticker } from './ProjectSticker';

const CATEGORIES: Array<ProjectCategory | 'ALL'> = [
  'ALL',
  'FULLSTACK',
  'SYSTEMS',
  'MOBILE',
  'AI',
  'CREATIVE_3D',
];

const VALID_CATEGORY_SET = new Set<string>(CATEGORIES);

export interface ProjectArchiveClientProps {
  locale: Locale;
  projects: LocalizedProject[];
}

export function ProjectArchiveClient({
  locale,
  projects,
}: ProjectArchiveClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const rawCategory = (searchParams.get('category') ?? 'ALL').toUpperCase();
  const selected: ProjectCategory | 'ALL' = VALID_CATEGORY_SET.has(rawCategory)
    ? (rawCategory as ProjectCategory | 'ALL')
    : 'ALL';

  const rawView = (searchParams.get('view') ?? 'index').toLowerCase();
  const viewMode: 'index' | 'split' = rawView === 'split' ? 'split' : 'index';

  const [focusedId, setFocusedId] = React.useState<string | null>(
    projects[0]?.id ?? null
  );
  const dict = useLanguage().dict.projects;

  const updateQuery = React.useCallback(
    (nextCategory: ProjectCategory | 'ALL', nextView: 'index' | 'split') => {
      const params = new URLSearchParams(searchParams.toString());
      if (nextCategory === 'ALL') {
        params.delete('category');
      } else {
        params.set('category', nextCategory);
      }
      if (nextView === 'index') {
        params.delete('view');
      } else {
        params.set('view', nextView);
      }
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const filtered = React.useMemo(() => {
    if (selected === 'ALL') {
      return projects;
    }
    return projects.filter((project) => project.category === selected);
  }, [projects, selected]);

  const activeSplitProject =
    filtered.find((item) => item.id === focusedId) ?? filtered[0] ?? null;
  const activeSplitCover = activeSplitProject
    ? safeMediaPath(activeSplitProject.coverImage)
    : null;
  const activeSplitHref = activeSplitProject
    ? localizeHref(locale, `/projeler/${encodeURIComponent(activeSplitProject.slug)}`)
    : '';

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 border-b border-[#f0ede6]/12 pb-6 md:flex-row md:items-center md:justify-between">
        <div
          role="tablist"
          aria-label={dict.title}
          className="flex flex-wrap gap-2"
        >
          {CATEGORIES.map((category) => {
            const active = selected === category;
            const label =
              category === 'ALL' ? dict.allFilter : dict.categories[category];
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => updateQuery(category, viewMode)}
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

        <div
          role="group"
          aria-label="View mode"
          className="hidden shrink-0 items-center rounded-[2px] border border-[#f0ede6]/16 bg-[#121316] p-0.5 font-mono text-[10px] tracking-[0.14em] md:inline-flex"
        >
          <button
            type="button"
            onClick={() => updateQuery(selected, 'index')}
            aria-pressed={viewMode === 'index'}
            className={cn(
              'rounded-[1px] px-3 py-1 transition-colors',
              viewMode === 'index'
                ? 'bg-[#f0ede6] font-semibold text-[#0a0b0c]'
                : 'text-[#8a8984] hover:text-[#f0ede6]'
            )}
          >
            {dict.viewModes.index}
          </button>
          <button
            type="button"
            onClick={() => updateQuery(selected, 'split')}
            aria-pressed={viewMode === 'split'}
            className={cn(
              'rounded-[1px] px-3 py-1 transition-colors',
              viewMode === 'split'
                ? 'bg-[#f0ede6] font-semibold text-[#0a0b0c]'
                : 'text-[#8a8984] hover:text-[#f0ede6]'
            )}
          >
            {dict.viewModes.split}
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          code="INDEX // 0"
          icon={Search}
          title={dict.emptyState}
          actionLabel={dict.resetFilters}
          onAction={() => updateQuery('ALL', viewMode)}
        />
      ) : viewMode === 'split' && activeSplitProject ? (
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="border-t border-[#f0ede6]/12 lg:col-span-5">
            {filtered.map((project, idx) => {
              const active = project.id === activeSplitProject.id;
              const href = localizeHref(
                locale,
                `/projeler/${encodeURIComponent(project.slug)}`
              );
              return (
                <div
                  key={project.id}
                  onMouseEnter={() => setFocusedId(project.id)}
                  onFocus={() => setFocusedId(project.id)}
                  className={cn(
                    'flex w-full items-center justify-between gap-2 border-b border-[#f0ede6]/12 py-5 transition-colors',
                    active ? 'text-[#f0ede6]' : 'text-[#8a8984] hover:text-[#f0ede6]'
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setFocusedId(project.id)}
                    data-cursor="view"
                    className="flex min-w-0 flex-1 items-baseline gap-4 text-left"
                  >
                    <span
                      className={cn(
                        'font-mono text-xs',
                        active ? 'text-[#ff4d00]' : 'text-[#8a8984]'
                      )}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="font-display truncate text-2xl font-medium tracking-[-0.025em] uppercase">
                      {project.title}
                    </span>
                  </button>
                  <div className="flex shrink-0 items-center gap-2">
                    <BookmarkButton
                      locale={locale}
                      kind="project"
                      slug={project.slug}
                      title={project.title}
                      href={href}
                      compact
                    />
                    <ArrowUpRight
                      className={cn(
                        'h-4 w-4 shrink-0',
                        active ? 'text-[#ff4d00]' : 'text-[#8a8984]/50'
                      )}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            <HardwareModule
              tone="chassis"
              className="sticky top-28 overflow-hidden"
            >
              {activeSplitCover ? (
                <ShaderImage
                  src={activeSplitCover}
                  alt={activeSplitProject.title}
                  sizes="(min-width: 1024px) 58vw, 100vw"
                  className="aspect-[16/9] w-full border-x-0 border-t-0"
                />
              ) : null}

              <div className="space-y-5 p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tracking-[0.14em] text-[#8a8984] uppercase">
                  <span>
                    {dict.categories[activeSplitProject.category]} /{' '}
                    {activeSplitProject.year}
                  </span>
                  <span className="text-[#ff4d00]">{activeSplitProject.status}</span>
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#f0ede6] uppercase">
                      {activeSplitProject.title}
                    </h2>
                    {activeSplitProject.stickerEnabled &&
                    activeSplitProject.stickerText ? (
                      <ProjectSticker
                        text={activeSplitProject.stickerText}
                        color={activeSplitProject.stickerColor}
                      />
                    ) : null}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#f0ede6]/85">
                    {activeSplitProject.tagline}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#8a8984]">
                    {activeSplitProject.summary}
                  </p>
                  {activeSplitProject.whyIBuiltIt ? (
                    <div className="mt-4 border-l-2 border-[#ff4d00]/70 bg-[#0a0b0c]/60 px-3 py-2">
                      <p className="font-mono text-[9px] tracking-[0.14em] text-[#ff4d00] uppercase">
                        {`// ${dict.whyIBuiltItLabel}`}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#f0ede6]/85">
                        {activeSplitProject.whyIBuiltIt}
                      </p>
                    </div>
                  ) : null}
                </div>

                {activeSplitProject.metrics.length > 0 ? (
                  <div className="grid grid-cols-3 gap-3 border-t border-[#f0ede6]/10 pt-4">
                    {activeSplitProject.metrics.map((metric) => (
                      <div key={metric.label}>
                        <p className="font-mono text-lg font-semibold text-[#f0ede6]">
                          {metric.value}
                        </p>
                        <p className="font-mono text-[10px] tracking-[0.12em] text-[#8a8984] uppercase">
                          {metric.label}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : null}

                <div className="flex flex-wrap items-center gap-3">
                  <Button asChild variant="primary" size="md">
                    <Link href={activeSplitHref}>
                      <span>{locale === 'tr' ? 'İncele' : 'Inspect'}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <BookmarkButton
                    locale={locale}
                    kind="project"
                    slug={activeSplitProject.slug}
                    title={activeSplitProject.title}
                    href={activeSplitHref}
                  />
                </div>
              </div>
            </HardwareModule>
          </div>
        </div>
      ) : (
        <ProjectIndexPortal locale={locale} projects={filtered} />
      )}
    </div>
  );
}
