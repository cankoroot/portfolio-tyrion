import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, Check, Code2, Info } from 'lucide-react';
import { MarkdownArticleClient } from '@/components/blog/MarkdownArticleClient';
import { ProjectSchematic } from '@/components/projects/ProjectSchematic';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { HardwareModule } from '@/components/ui/hardware-module';
import { getDictionary, isValidLocale, LOCALES, localizeHref } from '@/lib/i18n';
import { renderMarkdown } from '@/lib/markdown';
import { getProjectBySlug, getProjects } from '@/lib/repositories';
import { safeExternalUrl, safeMediaPath } from '@/lib/utils';

export async function generateStaticParams() {
  const params: Array<{ locale: string; slug: string }> = [];
  for (const locale of LOCALES) {
    const projects = await getProjects(locale);
    for (const project of projects) {
      params.push({ locale, slug: project.slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) return {};
  const project = await getProjectBySlug(locale, slug);
  if (!project) return {};

  return {
    title: project.title,
    description: project.tagline,
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const project = await getProjectBySlug(locale, slug);
  if (!project) {
    notFound();
  }

  const dict = getDictionary(locale);
  const liveUrl = safeExternalUrl(project.liveUrl);
  const githubUrl = safeExternalUrl(project.githubUrl);
  const coverImage = safeMediaPath(project.coverImage);

  const architectureRendered = project.architecture
    ? await renderMarkdown(project.architecture)
    : null;

  return (
    <article className="mx-auto max-w-6xl px-4 pb-28 pt-28 sm:px-6 sm:pt-32 lg:px-8">
      <Link
        href={localizeHref(locale, '/projeler')}
        className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.16em] text-[#8a8984] uppercase transition-colors hover:text-[#ff4d00]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>{dict.projects.backToProjects}</span>
      </Link>

      <header className="mt-8 border-b border-[#f0ede6]/14 pb-10">
        <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] tracking-[0.14em] uppercase">
          <Badge variant="signal">{dict.projects.categories[project.category]}</Badge>
          <span className="text-[#8a8984]">
            {dict.projects.yearLabel}: {project.year}
          </span>
          <span className="text-[#8a8984]">/</span>
          <span className="text-[#f0ede6]">
            {dict.projects.statusLabel}: {project.status}
          </span>
        </div>

        <h1 className="font-display mt-5 text-4xl font-semibold tracking-[-0.04em] text-[#f0ede6] uppercase sm:text-6xl">
          {project.title}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#8a8984] sm:text-lg">
          {project.tagline}
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          {liveUrl ? (
            <Button asChild variant="primary">
              <a href={liveUrl} target="_blank" rel="noopener noreferrer">
                <span>{dict.projects.liveLink}</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </Button>
          ) : null}
          {githubUrl ? (
            <Button asChild variant="secondary">
              <a href={githubUrl} target="_blank" rel="noopener noreferrer">
                <Code2 className="h-4 w-4" />
                <span>{dict.projects.sourceLink}</span>
              </a>
            </Button>
          ) : null}
        </div>
      </header>

      {coverImage ? (
        <figure className="mt-10 overflow-hidden rounded-[2px] border border-[#f0ede6]/16 bg-[#121316]">
          <Image
            src={coverImage}
            alt={project.title}
            width={1600}
            height={900}
            priority
            className="aspect-[16/9] w-full object-cover"
          />
        </figure>
      ) : null}

      {project.metrics.length > 0 ? (
        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          {project.metrics.map((metric) => (
            <HardwareModule key={metric.label} tone="chassis" className="p-5">
              <p className="font-mono text-2xl font-semibold tracking-tight text-[#f0ede6] sm:text-3xl">
                {metric.value}
              </p>
              <p className="mt-1.5 font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
                {metric.label}
              </p>
            </HardwareModule>
          ))}
        </section>
      ) : null}

      <section className="mt-14">
        <ProjectSchematic slug={project.slug} locale={locale} />
      </section>

      <div className="mt-14 grid gap-10 lg:grid-cols-12">
        <div className="space-y-10 lg:col-span-8">
          <section className="space-y-4">
            <h2 className="font-mono text-xs tracking-[0.18em] text-[#ff4d00] uppercase">
              {`01 // ${dict.projects.detailTitle}`}
            </h2>
            <p className="text-base leading-relaxed text-[#f0ede6]/88">
              {project.summary}
            </p>
          </section>

          {project.highlights.length > 0 ? (
            <section className="space-y-4">
              <h2 className="font-mono text-xs tracking-[0.18em] text-[#ff4d00] uppercase">
                {`02 // ${dict.projects.highlightsTitle}`}
              </h2>
              <ul className="divide-y divide-[#f0ede6]/10 border-y border-[#f0ede6]/10">
                {project.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 py-3.5 text-sm leading-relaxed text-[#f0ede6]/85"
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#ff4d00]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {architectureRendered ? (
            <section className="space-y-4">
              <h2 className="font-mono text-xs tracking-[0.18em] text-[#ff4d00] uppercase">
                {`03 // ${dict.projects.architectureTitle}`}
              </h2>
              <MarkdownArticleClient
                html={architectureRendered.html}
                toc={[]}
                copyLabel={dict.blog.copyCode}
                copiedLabel={dict.blog.copiedCode}
                tocTitle={dict.blog.tocTitle}
                compact
              />
            </section>
          ) : null}
        </div>

        <aside className="lg:col-span-4">
          <HardwareModule tone="chassis" className="sticky top-28 p-6">
            <h2 className="font-mono text-[10px] tracking-[0.18em] text-[#8a8984] uppercase">
              {dict.projects.techStackTitle}
            </h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-[1px] border border-[#f0ede6]/14 bg-[#0a0b0c] px-2.5 py-1 font-mono text-[11px] text-[#f0ede6]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </HardwareModule>
        </aside>
      </div>

      {/* Restrained AS-IS Technical & Code Disclaimer */}
      <footer className="mt-16 border-t border-[#f0ede6]/12 pt-6">
        <div className="flex items-start gap-3 text-xs leading-relaxed text-[#8a8984]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#8a8984]" />
          <p>
            {locale === 'tr'
              ? 'Bu proje notları ve örnek kod parçaları bilgilendirme amacıyla "olduğu gibi" (AS-IS) paylaşılmıştır; yatırım, hukuki veya tıbbi tavsiye niteliği taşımaz. '
              : 'These project notes and accompanying code snippets are provided "as is" (AS-IS) for informational purposes and do not constitute investment, legal, or medical advice. '}
            <Link
              href={localizeHref(locale, '/gizlilik')}
              className="text-[#f0ede6] underline decoration-[#f0ede6]/25 underline-offset-2 transition-colors hover:text-[#ff4d00]"
            >
              {locale === 'tr' ? 'Telif ve sorumluluk reddi →' : 'Legal notice & disclaimer →'}
            </Link>
          </p>
        </div>
      </footer>
    </article>
  );
}
