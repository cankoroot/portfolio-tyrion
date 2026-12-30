'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { ShaderImage } from '@/components/3d/ShaderImage';
import { BookmarkButton } from '@/components/ui/BookmarkButton';
import { useLanguage } from '@/contexts/LanguageContext';
import { localizeHref } from '@/lib/i18n';
import { cn, safeMediaPath } from '@/lib/utils';
import type { Locale, LocalizedProject } from '@/types/content';
import { ProjectSticker } from './ProjectSticker';

function subscribeDesktopFine(callback: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }
  const mq = window.matchMedia(
    '(hover: hover) and (pointer: fine) and (min-width: 768px)'
  );
  mq.addEventListener('change', callback);
  return () => mq.removeEventListener('change', callback);
}

function getDesktopFineSnapshot(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  return window.matchMedia(
    '(hover: hover) and (pointer: fine) and (min-width: 768px)'
  ).matches;
}

export interface ProjectIndexPortalProps {
  locale: Locale;
  projects: LocalizedProject[];
}

export function ProjectIndexPortal({
  locale,
  projects,
}: ProjectIndexPortalProps) {
  const dict = useLanguage().dict.projects;
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const canHover = React.useSyncExternalStore(
    subscribeDesktopFine,
    getDesktopFineSnapshot,
    () => false
  );

  const rawX = useMotionValue(-400);
  const rawY = useMotionValue(-400);
  const portalX = useSpring(rawX, { stiffness: 320, damping: 32, mass: 0.4 });
  const portalY = useSpring(rawY, { stiffness: 320, damping: 32, mass: 0.4 });

  const activeIndex = React.useMemo(
    () => projects.findIndex((p) => p.id === activeId),
    [projects, activeId]
  );
  const activeProject = activeIndex >= 0 ? projects[activeIndex] : null;
  const activeCover = activeProject ? safeMediaPath(activeProject.coverImage) : null;

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!canHover || event.pointerType !== 'mouse') {
      return;
    }
    rawX.set(event.clientX + 28);
    rawY.set(event.clientY - 120);
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setActiveId(null)}
      className="relative border-t border-[#f0ede6]/12"
    >
      {projects.map((project, idx) => {
        const num = String(idx + 1).padStart(2, '0');
        const isActive = activeId === project.id;
        const isDimmed = activeId !== null && !isActive;
        const metric = project.metrics[0];
        const cover = safeMediaPath(project.coverImage);
        const href = localizeHref(
          locale,
          `/projeler/${encodeURIComponent(project.slug)}`
        );

        return (
          <div
            key={project.id}
            onPointerEnter={() => setActiveId(project.id)}
            onFocus={() => setActiveId(project.id)}
            onBlur={() => setActiveId(null)}
            className={cn(
              'group border-b border-[#f0ede6]/12 py-6 transition-opacity duration-200 sm:py-8',
              isDimmed ? 'md:opacity-25' : 'opacity-100'
            )}
          >
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <Link
                href={href}
                data-cursor="view"
                className="flex min-w-0 flex-1 items-baseline gap-4 transition-transform duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] md:gap-8 md:group-hover:translate-x-2"
              >
                <span className="shrink-0 font-mono text-xs font-medium tracking-[0.14em] text-[#ff4d00]">
                  {num}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-display truncate text-3xl font-medium tracking-[-0.03em] text-[#f0ede6] uppercase sm:text-5xl lg:text-6xl">
                      {project.title}
                    </h3>
                    {project.stickerEnabled && project.stickerText ? (
                      <ProjectSticker
                        text={project.stickerText}
                        color={project.stickerColor}
                      />
                    ) : null}
                  </div>
                  <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-[#8a8984] sm:text-sm">
                    {project.tagline}
                  </p>
                  {project.whyIBuiltIt ? (
                    <p className="mt-2 max-w-xl border-l border-[#ff4d00]/55 pl-2.5 font-mono text-[11px] leading-relaxed text-[#f0ede6]/72">
                      <span className="text-[#ff4d00]">{dict.whyIBuiltItLabel}:</span>{' '}
                      {project.whyIBuiltIt}
                    </p>
                  ) : null}
                </div>
              </Link>

              <div className="flex shrink-0 items-center justify-between gap-4 pl-8 md:justify-end md:gap-5 md:pl-0">
                <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.14em] text-[#8a8984] uppercase">
                  <span>{dict.categories[project.category]}</span>
                  <span className="text-[#f0ede6]/25">/</span>
                  <span>{project.year}</span>
                </div>
                {metric ? (
                  <span className="hidden font-mono text-xs text-[#f0ede6] lg:inline">
                    {metric.value}
                  </span>
                ) : null}
                <BookmarkButton
                  locale={locale}
                  kind="project"
                  slug={project.slug}
                  title={project.title}
                  href={href}
                  compact
                />
                <Link
                  href={href}
                  aria-label={project.title}
                  data-cursor="view"
                  className="text-[#8a8984] transition-all duration-200 hover:-translate-y-0.5 hover:translate-x-0.5 hover:text-[#ff4d00]"
                >
                  <ArrowUpRight className="h-5 w-5" />
                </Link>
              </div>
            </div>

            {cover ? (
              <Link href={href} className="mt-4 block md:hidden">
                <ShaderImage
                  src={cover}
                  alt={project.title}
                  sizes="100vw"
                  className="aspect-[16/9] w-full rounded-[2px]"
                />
              </Link>
            ) : null}
          </div>
        );
      })}

      {/* Spring-lagged desktop floating cover preview portal (zero extra WebGL contexts) */}
      {canHover && activeProject && activeCover ? (
        <motion.div
          aria-hidden="true"
          style={{ x: portalX, y: portalY }}
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.18, ease: [0.19, 1, 0.22, 1] }}
          className="pointer-events-none fixed left-0 top-0 z-30 hidden w-[340px] overflow-hidden rounded-[2px] border border-[#f0ede6]/25 bg-[#0a0b0c] shadow-[0_24px_60px_rgba(0,0,0,0.7)] md:block"
        >
          <div className="relative aspect-[16/9] w-full bg-[#121316]">
            <Image
              src={activeCover}
              alt=""
              fill
              sizes="340px"
              className="object-cover"
            />
          </div>
          <div className="flex items-center justify-between border-t border-[#f0ede6]/12 px-3 py-2 font-mono text-[10px] tracking-[0.12em] uppercase">
            <span className="truncate text-[#f0ede6]">
              {String(activeIndex + 1).padStart(2, '0')} {`//`} {activeProject.title}
            </span>
            {activeProject.metrics[0] ? (
              <span className="shrink-0 text-[#ff4d00]">
                {activeProject.metrics[0].value}
              </span>
            ) : null}
          </div>
        </motion.div>
      ) : null}
    </div>
  );
}
