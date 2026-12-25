import type * as React from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  BookOpen,
  Film,
  Languages,
  Layers,
  Radio,
} from 'lucide-react';
import nowData from '@/data/now.json';
import { getDictionary, localizeHref } from '@/lib/i18n';
import { formatDate, safeExternalUrl } from '@/lib/utils';
import type { Locale, SiteNowData } from '@/types/content';

export function NowWidget({
  locale,
  data,
}: {
  locale: Locale;
  data?: SiteNowData | null;
}) {
  const dict = getDictionary(locale).now;

  const projectName = data
    ? data.activeProject[locale]
    : nowData.activeProject.name;
  const projectSlug = data
    ? data.activeProject.slug
    : nowData.activeProject.slug;
  const projectDesc = data
    ? locale === 'tr'
      ? data.activeProject.descTr
      : data.activeProject.descEn
    : nowData.activeProject.description[locale];
  const rawProgress = data
    ? data.activeProject.progress
    : nowData.activeProject.progress;
  const progress = Math.max(
    0,
    Math.min(100, Number.isFinite(rawProgress) ? rawProgress : 0)
  );

  const readingTitle = data ? data.reading.title : nowData.reading.title;
  const readingAuthor = data ? data.reading.author : nowData.reading.author;
  const readingUrl = safeExternalUrl(
    data ? data.reading.url : nowData.reading.url
  );

  const movieTitle =
    (data?.movie?.title?.trim() || nowData.movie?.title) ?? '';
  const movieDirectorYear =
    (data?.movie?.directorYear?.trim() || nowData.movie?.directorYear) ?? '';

  const languageName =
    (data?.language?.name?.trim() || nowData.language?.name) ?? '';
  const languageNote =
    (data?.language?.note?.trim() || nowData.language?.note) ?? '';

  const statusNote = data ? data.statusNote[locale] : nowData.statusNote[locale];
  const updatedAt = data ? data.updatedAt : nowData.updatedAt;

  return (
    <div className="space-y-6 pb-2 pr-1.5">
      {/* Comic Masthead Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="comic-tilt inline-block -rotate-1 border-2 border-[#050507] bg-[#ffd400] px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.14em] text-[#050507] uppercase shadow-[3px_3px_0_#ff4d00]">
            {'NOW! // ISSUE #01'}
          </p>
          <h2 className="font-display text-3xl font-bold tracking-[-0.02em] text-[#f0ede6] uppercase [text-shadow:2px_2px_0_#ff4d00] sm:text-4xl">
            {dict.title}
          </h2>
        </div>
        <p className="inline-flex self-start border-2 border-[#f0ede6] bg-[#14151a] px-3 py-1 font-mono text-[10px] font-medium tracking-[0.14em] text-[#f0ede6] uppercase shadow-[3px_3px_0_#050507] sm:self-auto">
          {`${dict.updatedAt}: ${formatDate(updatedAt, locale)}`}
        </p>
      </div>

      {/* Main Feature Panel: Active Project */}
      <div
        className="comic-panel-hover group relative overflow-x-clip border-[3px] border-[#f0ede6] bg-[#14151a] p-5 sm:p-6"
        style={{ '--comic-shadow': '#ff4d00' } as React.CSSProperties}
      >
        <div
          aria-hidden="true"
          className="comic-halftone-dark pointer-events-none absolute right-0 top-0 h-full w-1/2 opacity-70"
        />
        <span
          aria-hidden="true"
          className="comic-tilt pointer-events-none absolute right-3 top-3 z-20 rotate-3 border-2 border-[#050507] bg-[#ff4d00] px-2 py-0.5 font-display text-[11px] font-black tracking-[0.08em] text-[#050507] uppercase opacity-80 shadow-[2px_2px_0_#050507] transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
        >
          LIVE!
        </span>

        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="comic-tilt inline-flex -rotate-1 items-center gap-1.5 border-2 border-[#050507] bg-[#ffd400] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#050507] uppercase shadow-[3px_3px_0_#050507]">
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{dict.activeProject}</span>
              </span>
              <span className="inline-flex border-2 border-[#050507] bg-[#ff4d00] px-2 py-0.5 font-mono text-[10px] font-bold text-[#050507] shadow-[2px_2px_0_#050507]">
                {`${progress}%!`}
              </span>
            </div>

            <h3 className="font-display mt-3.5 break-words text-2xl font-bold leading-tight tracking-[-0.02em] text-[#f0ede6] sm:text-3xl">
              {projectName}
            </h3>
            <p className="mt-2 break-words text-xs leading-relaxed text-[#d6d3cb] sm:text-sm">
              {projectDesc}
            </p>
          </div>

          <div className="flex w-full shrink-0 flex-col gap-4 lg:w-80">
            {/* Striped Comic Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between font-mono text-[10px] font-bold tracking-[0.14em] text-[#f0ede6] uppercase">
                <span>{dict.progressLabel}</span>
                <span>{`${progress}%`}</span>
              </div>
              <div
                role="progressbar"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={dict.progressLabel}
                className="h-4 w-full border-2 border-[#f0ede6] bg-[#0a0b0c] p-[2px]"
              >
                <div
                  className="comic-progress-stripes h-full"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Warm Comic Paper Speech Bubble */}
            <div className="relative border-2 border-[#050507] bg-[#f4efe2] px-3 py-2 text-[#0a0b0c] shadow-[3px_3px_0_#050507]">
              <p className="flex items-start gap-2 font-mono text-[11px] font-medium leading-snug break-words">
                <Radio
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ff4d00]"
                  aria-hidden="true"
                />
                <span>{statusNote}</span>
              </p>
              <span
                aria-hidden="true"
                className="absolute -bottom-[7px] left-5 h-3 w-3 rotate-45 border-b-2 border-r-2 border-[#050507] bg-[#f4efe2]"
              />
            </div>

            {/* Yellow Comic Action CTA */}
            <Link
              href={localizeHref(
                locale,
                `/projeler/${encodeURIComponent(projectSlug)}`
              )}
              className="inline-flex self-start items-center gap-1.5 border-2 border-[#050507] bg-[#ffd400] px-3.5 py-2 font-mono text-[11px] font-bold tracking-[0.12em] text-[#050507] uppercase shadow-[3px_3px_0_#ff4d00] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd400]"
            >
              <span>{dict.openProject}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom 3 Graphic Novel Panels: Book / Movie / Language (plain text only, 5846 FSEK compliant) */}
      <div className="grid gap-5 md:grid-cols-3">
        {/* Panel 01 — Book (High-Contrast Warm Comic Paper) */}
        <div
          className="comic-panel-hover group relative flex flex-col justify-between overflow-x-clip border-[3px] border-[#050507] bg-[#f4efe2] p-5 text-[#0a0b0c]"
          style={{ '--comic-shadow': '#ff4d00' } as React.CSSProperties}
        >
          <div
            aria-hidden="true"
            className="comic-halftone-paper pointer-events-none absolute bottom-0 right-0 h-2/3 w-2/3 opacity-80"
          />
          <span
            aria-hidden="true"
            className="comic-tilt pointer-events-none absolute right-3 top-3 z-20 rotate-3 border-2 border-[#050507] bg-[#ff4d00] px-2 py-0.5 font-display text-[11px] font-black tracking-[0.08em] text-[#050507] uppercase opacity-80 shadow-[2px_2px_0_#050507] transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
          >
            READ!
          </span>

          <div className="relative z-10">
            <p className="comic-tilt inline-flex -rotate-1 items-center gap-1.5 border-2 border-[#050507] bg-[#ffd400] px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.12em] text-[#050507] uppercase shadow-[2px_2px_0_#050507]">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{dict.reading}</span>
            </p>
            <h3 className="font-display mt-3.5 break-words text-lg font-bold leading-snug text-[#0a0b0c]">
              {readingTitle || dict.emptyValue}
            </h3>
            {readingAuthor ? (
              <p className="mt-1.5 break-words font-mono text-[11px] font-medium text-[#3b3936]">
                {readingAuthor}
              </p>
            ) : null}
          </div>

          <div className="relative z-10 mt-5 flex flex-wrap items-center justify-between gap-2 border-t-2 border-[#050507]/20 pt-3">
            <span className="font-mono text-[9px] font-bold tracking-[0.16em] text-[#3b3936] uppercase">
              {'PANEL // 01'}
            </span>
            {readingUrl ? (
              <a
                href={readingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 border-2 border-[#050507] bg-[#0a0b0c] px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.12em] text-[#f4efe2] uppercase transition-colors hover:bg-[#ff4d00] hover:text-[#050507] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#050507]"
              >
                <span>{dict.sourceLabel}</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
            ) : null}
          </div>
        </div>

        {/* Panel 02 — Movie (Deep Ink) */}
        <div
          className="comic-panel-hover group relative flex flex-col justify-between overflow-x-clip border-[3px] border-[#f0ede6] bg-[#14151a] p-5 text-[#f0ede6]"
          style={{ '--comic-shadow': '#ffd400' } as React.CSSProperties}
        >
          <div
            aria-hidden="true"
            className="comic-halftone-dark pointer-events-none absolute bottom-0 right-0 h-2/3 w-2/3 opacity-75"
          />
          <span
            aria-hidden="true"
            className="comic-tilt pointer-events-none absolute right-3 top-3 z-20 rotate-3 border-2 border-[#050507] bg-[#ffd400] px-2 py-0.5 font-display text-[11px] font-black tracking-[0.08em] text-[#050507] uppercase opacity-80 shadow-[2px_2px_0_#050507] transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
          >
            WATCH!
          </span>

          <div className="relative z-10">
            <p className="comic-tilt inline-flex -rotate-1 items-center gap-1.5 border-2 border-[#050507] bg-[#ff4d00] px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.12em] text-[#050507] uppercase shadow-[2px_2px_0_#050507]">
              <Film className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{dict.movie}</span>
            </p>
            <h3 className="font-display mt-3.5 break-words text-lg font-bold leading-snug text-[#f0ede6]">
              {movieTitle || dict.emptyValue}
            </h3>
            {movieDirectorYear ? (
              <p className="mt-1.5 break-words font-mono text-[11px] text-[#b4b0a8]">
                {movieDirectorYear}
              </p>
            ) : null}
          </div>

          <p className="relative z-10 mt-5 border-t-2 border-[#f0ede6]/20 pt-3 font-mono text-[9px] font-bold tracking-[0.16em] text-[#ffd400] uppercase">
            {'PANEL // 02'}
          </p>
        </div>

        {/* Panel 03 — Language (Graphite Carbon) */}
        <div
          className="comic-panel-hover group relative flex flex-col justify-between overflow-x-clip border-[3px] border-[#f0ede6] bg-[#181a20] p-5 text-[#f0ede6]"
          style={{ '--comic-shadow': '#f0ede6' } as React.CSSProperties}
        >
          <div
            aria-hidden="true"
            className="comic-halftone-dark pointer-events-none absolute bottom-0 right-0 h-2/3 w-2/3 opacity-70"
          />
          <span
            aria-hidden="true"
            className="comic-tilt pointer-events-none absolute right-3 top-3 z-20 rotate-3 border-2 border-[#050507] bg-[#ffd400] px-2 py-0.5 font-display text-[11px] font-black tracking-[0.08em] text-[#050507] uppercase opacity-80 shadow-[2px_2px_0_#050507] transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
          >
            STUDY!
          </span>

          <div className="relative z-10">
            <p className="comic-tilt inline-flex -rotate-1 items-center gap-1.5 border-2 border-[#050507] bg-[#f0ede6] px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-[0.12em] text-[#050507] uppercase shadow-[2px_2px_0_#050507]">
              <Languages className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{dict.language}</span>
            </p>
            <h3 className="font-display mt-3.5 break-words text-lg font-bold leading-snug text-[#f0ede6]">
              {languageName || dict.emptyValue}
            </h3>
            {languageNote ? (
              <p className="mt-1.5 break-words text-xs leading-relaxed text-[#b4b0a8]">
                {languageNote}
              </p>
            ) : null}
          </div>

          <p className="relative z-10 mt-5 border-t-2 border-[#f0ede6]/20 pt-3 font-mono text-[9px] font-bold tracking-[0.16em] text-[#f0ede6]/80 uppercase">
            {'PANEL // 03'}
          </p>
        </div>
      </div>
    </div>
  );
}
