import Link from 'next/link';
import { ArrowUpRight, BookOpen, Cpu, Layers, Radio } from 'lucide-react';
import { HardwareModule } from '@/components/ui/hardware-module';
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

  const learningTech = data ? data.learning.tech : nowData.learning.topic;
  const learningNote = data
    ? locale === 'tr'
      ? data.learning.noteTr
      : data.learning.noteEn
    : nowData.learning.note[locale];

  const statusNote = data ? data.statusNote[locale] : nowData.statusNote[locale];
  const updatedAt = data ? data.updatedAt : nowData.updatedAt;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <p className="font-mono text-xs tracking-[0.18em] text-[#ff4d00] uppercase">
            {dict.eyebrow}
          </p>
          <h2 className="font-display mt-1 text-2xl font-semibold tracking-[-0.025em] text-[#f0ede6] sm:text-3xl">
            {dict.title}
          </h2>
        </div>
        <p className="font-mono text-[10px] tracking-[0.14em] text-[#8a8984] uppercase">
          {`${dict.updatedAt}: ${formatDate(updatedAt, locale)}`}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <HardwareModule tone="chassis" className="flex flex-col justify-between p-5 lg:col-span-2">
          <div>
            <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-[#8a8984] uppercase">
              <span className="inline-flex items-center gap-1.5 text-[#ff4d00]">
                <Layers className="h-3.5 w-3.5" />
                <span>{dict.activeProject}</span>
              </span>
              <span>{`${dict.progressLabel}: ${progress}%`}</span>
            </div>
            <h3 className="font-display mt-3 text-xl font-semibold text-[#f0ede6]">
              {projectName}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#8a8984] sm:text-sm">
              {projectDesc}
            </p>
          </div>

          <div className="mt-5 space-y-3">
            <div className="h-1.5 w-full bg-[#181a1f]">
              <div
                className="h-full bg-[#ff4d00]"
                style={{ width: `${progress}%` }}
              />
            </div>
            <Link
              href={localizeHref(
                locale,
                `/projeler/${encodeURIComponent(projectSlug)}`
              )}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.14em] text-[#f0ede6] uppercase transition-colors hover:text-[#ff4d00]"
            >
              <span>{dict.openProject}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </HardwareModule>

        <HardwareModule tone="chassis" className="flex flex-col justify-between p-5">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] text-[#8a8984] uppercase">
              <BookOpen className="h-3.5 w-3.5 text-[#ff4d00]" />
              <span>{dict.reading}</span>
            </p>
            <h3 className="font-display mt-3 text-base font-semibold leading-snug text-[#f0ede6]">
              {readingTitle}
            </h3>
            <p className="mt-1 font-mono text-[11px] text-[#8a8984]">
              {readingAuthor}
            </p>
          </div>

          {readingUrl ? (
            <a
              href={readingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.14em] text-[#f0ede6]/80 uppercase transition-colors hover:text-[#ff4d00]"
            >
              <span>Source</span>
              <ArrowUpRight className="h-3 w-3" />
            </a>
          ) : null}
        </HardwareModule>

        <HardwareModule tone="chassis" className="flex flex-col justify-between p-5">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] text-[#8a8984] uppercase">
              <Cpu className="h-3.5 w-3.5 text-[#ff4d00]" />
              <span>{dict.learning}</span>
            </p>
            <h3 className="font-display mt-3 text-sm font-semibold text-[#f0ede6]">
              {learningTech}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#8a8984]">
              {learningNote}
            </p>
          </div>
          <p className="mt-4 flex items-start gap-1.5 border-t border-[#f0ede6]/10 pt-3 font-mono text-[10px] text-[#f0ede6]/75">
            <Radio className="mt-0.5 h-3 w-3 shrink-0 text-[#ff4d00]" />
            <span>{statusNote}</span>
          </p>
        </HardwareModule>
      </div>
    </div>
  );
}
