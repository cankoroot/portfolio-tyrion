import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, Check, Code2, Info } from 'lucide-react';
import { KineticHeading } from '@/components/animations/KineticHeading';
import { MarkdownArticleClient } from '@/components/blog/MarkdownArticleClient';
import { ArchitectureDiagram } from '@/components/lab/ArchitectureDiagram';
import { InteractivePlayground } from '@/components/lab/InteractivePlayground';
import { ProjectAdrSection } from '@/components/projects/ProjectAdrSection';
import { ProjectCoverLightbox } from '@/components/projects/ProjectCoverLightbox';
import { ProjectSticker } from '@/components/projects/ProjectSticker';
import { JsonLd } from '@/components/seo/JsonLd';
import { Badge } from '@/components/ui/badge';
import { BookmarkButton } from '@/components/ui/BookmarkButton';
import { Button } from '@/components/ui/button';
import { HardwareModule } from '@/components/ui/hardware-module';
import { isValidLocale, LOCALES, localizeHref, mergeDictionary } from '@/lib/i18n';
import { renderMarkdown } from '@/lib/markdown';
import {
  getChangelogs,
  getPosts,
  getProjectBySlug,
  getProjects,
  getSiteConfig,
} from '@/lib/repositories';
import { buildPageMetadata } from '@/lib/seo';
import { SITE_CONFIG } from '@/lib/site-config';
import { formatDate, safeExternalUrl, safeMediaPath } from '@/lib/utils';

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

  return buildPageMetadata({
    locale,
    path: `/projeler/${encodeURIComponent(project.slug)}`,
    title: project.title,
    description: project.tagline,
    tags: project.techStack,
  });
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

  const siteConfig = await getSiteConfig();
  const dict = mergeDictionary(locale, siteConfig.copyOverrides);
  const liveUrl = safeExternalUrl(project.liveUrl);
  const githubUrl = safeExternalUrl(project.githubUrl);
  const coverImage = safeMediaPath(project.coverImage);

  const [architectureRendered, allPosts, allChangelogs] = await Promise.all([
    project.architecture
      ? renderMarkdown(project.architecture)
      : Promise.resolve(null),
    project.relatedPostSlugs?.length
      ? getPosts(locale)
      : Promise.resolve([]),
    project.relatedChangelogVersions?.length
      ? getChangelogs(locale)
      : Promise.resolve([]),
  ]);

  const relatedPostSlugSet = new Set(project.relatedPostSlugs ?? []);
  const relatedPosts = allPosts.filter((p) => relatedPostSlugSet.has(p.slug));
  const relatedVersionSet = new Set(project.relatedChangelogVersions ?? []);
  const relatedReleases = allChangelogs.filter((c) =>
    relatedVersionSet.has(c.version)
  );

  const softwareJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: project.title,
    description: project.tagline,
    applicationCategory: project.category,
    operatingSystem:
      project.category === 'MOBILE' ? 'iOS, Android' : 'Web',
    url: `${SITE_CONFIG.siteUrl}/${locale}/projeler/${encodeURIComponent(project.slug)}`,
    ...(liveUrl ? { installUrl: liveUrl } : {}),
    ...(githubUrl ? { codeRepository: githubUrl } : {}),
    dateCreated: `${project.year}-01-01`,
    inLanguage: locale === 'tr' ? 'tr-TR' : 'en-US',
    author: {
      '@type': 'Person',
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.siteUrl,
    },
  };

  return (
    <article className="mx-auto max-w-6xl px-4 pb-28 pt-28 sm:px-6 sm:pt-32 lg:px-8">
      <JsonLd data={softwareJsonLd} />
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
          {project.stickerEnabled && project.stickerText ? (
            <ProjectSticker
              text={project.stickerText}
              color={project.stickerColor}
            />
          ) : null}
        </div>

        <KineticHeading
          as="h1"
          intensity={0.75}
          className="font-display mt-5 text-4xl font-semibold tracking-[-0.04em] text-[#f0ede6] uppercase sm:text-6xl"
        >
          {project.title}
        </KineticHeading>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#8a8984] sm:text-lg">
          {project.tagline}
        </p>

        {project.whyIBuiltIt ? (
          <div className="mt-6 max-w-2xl border-l-2 border-[#ff4d00] bg-[#121316]/75 px-4 py-3">
            <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#ff4d00] uppercase">
              {`// ${dict.projects.whyIBuiltItLabel}`}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[#f0ede6]/90">
              {project.whyIBuiltIt}
            </p>
          </div>
        ) : null}

        <div className="mt-8 flex flex-wrap items-center gap-3">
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
          <BookmarkButton
            locale={locale}
            kind="project"
            slug={project.slug}
            title={project.title}
            href={localizeHref(locale, `/projeler/${encodeURIComponent(project.slug)}`)}
          />
        </div>
      </header>

      {coverImage ? (
        <figure className="mt-10 overflow-hidden rounded-[2px]">
          <ProjectCoverLightbox
            src={coverImage}
            alt={project.title}
            caption={project.tagline}
            gallery={project.gallery}
            sizes="(max-width: 1152px) 100vw, 1152px"
            priority
            openLabel={dict.projects.expandCover}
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
        {project.architectureGraph ? (
          <ArchitectureDiagram graph={project.architectureGraph} locale={locale} />
        ) : null}
      </section>

      {project.playgroundPreset ? (
        <section className="mt-10">
          <InteractivePlayground
            key={project.slug}
            locale={locale}
            initialPreset={project.playgroundPreset}
            projectTitle={project.title}
            locked
          />
        </section>
      ) : null}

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

      {project.adrs && project.adrs.length > 0 ? (
        <div className="mt-14">
          <ProjectAdrSection adrs={project.adrs} locale={locale} />
        </div>
      ) : null}

      {relatedPosts.length > 0 || relatedReleases.length > 0 ? (
        <section className="mt-14 grid gap-8 border-t border-[#f0ede6]/12 pt-10 md:grid-cols-2">
          {relatedPosts.length > 0 ? (
            <div className="space-y-4">
              <h2 className="font-mono text-xs tracking-[0.18em] text-[#ff4d00] uppercase">
                {`06 // ${dict.projects.relatedPosts}`}
              </h2>
              <div className="divide-y divide-[#f0ede6]/10 border-y border-[#f0ede6]/10">
                {relatedPosts.map((post) => (
                  <Link
                    key={post.id}
                    href={localizeHref(
                      locale,
                      `/blog/${encodeURIComponent(post.slug)}`
                    )}
                    className="group flex items-start justify-between gap-3 py-4"
                  >
                    <div className="space-y-1">
                      <p className="font-display text-sm font-medium text-[#f0ede6] transition-colors group-hover:text-[#ff4d00]">
                        {post.title}
                      </p>
                      <p className="font-mono text-[10px] text-[#8a8984] uppercase">
                        {`${dict.blog.types[post.type]} · ${formatDate(post.publishedAt, locale)}`}
                      </p>
                    </div>
                    <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-[#8a8984] group-hover:text-[#ff4d00]" />
                  </Link>
                ))}
              </div>
            </div>
          ) : null}

          {relatedReleases.length > 0 ? (
            <div className="space-y-4">
              <h2 className="font-mono text-xs tracking-[0.18em] text-[#ff4d00] uppercase">
                {`07 // ${dict.projects.relatedReleases}`}
              </h2>
              <div className="divide-y divide-[#f0ede6]/10 border-y border-[#f0ede6]/10">
                {relatedReleases.map((release) => (
                  <Link
                    key={release.id}
                    href={localizeHref(
                      locale,
                      `/gunluk#release-${encodeURIComponent(release.version)}`
                    )}
                    className="group flex items-start justify-between gap-3 py-4"
                  >
                    <div className="space-y-1">
                      <p className="font-mono text-xs font-medium text-[#ff4d00]">
                        {release.version}
                      </p>
                      <p className="text-sm text-[#f0ede6]/90 transition-colors group-hover:text-[#ff4d00]">
                        {release.title}
                      </p>
                    </div>
                    <time className="shrink-0 font-mono text-[10px] text-[#8a8984]">
                      {formatDate(release.releasedAt, locale)}
                    </time>
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </section>
      ) : null}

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
