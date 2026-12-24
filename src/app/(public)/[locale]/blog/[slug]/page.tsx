import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, Info } from 'lucide-react';
import { KineticHeading } from '@/components/animations/KineticHeading';
import { ReadingProgress } from '@/components/animations/ReadingProgress';
import { MarkdownArticleClient } from '@/components/blog/MarkdownArticleClient';
import { ShareBar } from '@/components/blog/ShareBar';
import { InteractivePlayground } from '@/components/lab/InteractivePlayground';
import { JsonLd } from '@/components/seo/JsonLd';
import { Badge } from '@/components/ui/badge';
import { BookmarkButton } from '@/components/ui/BookmarkButton';
import { getDictionary, isValidLocale, LOCALES, localizeHref } from '@/lib/i18n';
import { renderMarkdown } from '@/lib/markdown';
import { getPostBySlug, getPosts, getProjects } from '@/lib/repositories';
import { buildPageMetadata } from '@/lib/seo';
import { SITE_CONFIG } from '@/lib/site-config';
import { formatDate, safeExternalUrl } from '@/lib/utils';

export async function generateStaticParams() {
  const params: Array<{ locale: string; slug: string }> = [];
  for (const locale of LOCALES) {
    const posts = await getPosts(locale);
    for (const post of posts) {
      params.push({ locale, slug: post.slug });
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
  const post = await getPostBySlug(locale, slug);
  if (!post) return {};

  return buildPageMetadata({
    locale,
    path: `/blog/${encodeURIComponent(post.slug)}`,
    title: post.title,
    description: post.excerpt,
    type: 'article',
    publishedTime: post.publishedAt,
    tags: post.tags,
  });
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const post = await getPostBySlug(locale, slug);
  if (!post) {
    notFound();
  }

  const dict = getDictionary(locale);
  const [{ html, toc }, allProjects] = await Promise.all([
    renderMarkdown(post.content),
    post.relatedProjectSlugs?.length ? getProjects(locale) : Promise.resolve([]),
  ]);
  const relatedProjectSet = new Set(post.relatedProjectSlugs ?? []);
  const relatedProjects = allProjects.filter((proj) =>
    relatedProjectSet.has(proj.slug)
  );
  const sourceUrl = safeExternalUrl(post.sourceUrl);
  const httpsSourceUrl =
    sourceUrl && sourceUrl.startsWith('https://') ? sourceUrl : null;
  const canonicalUrl = `${SITE_CONFIG.siteUrl}/${locale}/blog/${encodeURIComponent(post.slug)}`;
  const blogPostingJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    inLanguage: locale === 'tr' ? 'tr-TR' : 'en-US',
    keywords: post.tags.join(', '),
    mainEntityOfPage: canonicalUrl,
    url: canonicalUrl,
    author: {
      '@type': 'Person',
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.siteUrl,
    },
    ...(post.type === 'NEWS' && httpsSourceUrl
      ? { isBasedOn: httpsSourceUrl, citation: httpsSourceUrl }
      : {}),
  };

  return (
    <>
      <JsonLd data={blogPostingJsonLd} />
      <ReadingProgress />
      <article className="mx-auto max-w-6xl px-4 pb-28 pt-28 sm:px-6 sm:pt-32 lg:px-8">
        <Link
          href={localizeHref(locale, '/blog')}
          className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.16em] text-[#8a8984] uppercase transition-colors hover:text-[#ff4d00]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{dict.blog.backToBlog}</span>
        </Link>

        <header className="mt-8 border-b border-[#f0ede6]/14 pb-10">
          <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] text-[#8a8984]">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant={post.type === 'NEWS' ? 'bone' : 'signal'}>
                {dict.blog.types[post.type]}
              </Badge>
              <time>{formatDate(post.publishedAt, locale)}</time>
              <span>/</span>
              <span>
                {post.readingTimeMin} {dict.blog.readingTimeSuffix}
              </span>
            </div>
            <BookmarkButton
              locale={locale}
              kind="post"
              slug={post.slug}
              title={post.title}
              href={localizeHref(locale, `/blog/${encodeURIComponent(post.slug)}`)}
            />
          </div>

          <KineticHeading
            as="h1"
            intensity={0.7}
            className="font-display mt-5 max-w-4xl text-3xl font-semibold leading-[1.06] tracking-[-0.03em] text-[#f0ede6] sm:text-5xl"
          >
            {post.title}
          </KineticHeading>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#8a8984] sm:text-lg">
            {post.excerpt}
          </p>

          <div className="mt-6 flex flex-wrap gap-2 font-mono text-[10px] tracking-[0.12em] text-[#8a8984] uppercase">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-[1px] border border-[#f0ede6]/12 px-2 py-0.5"
              >
                #{tag}
              </span>
            ))}
          </div>
        </header>

        {/* FSEK Source Attribution Box for NEWS entries */}
        {post.type === 'NEWS' && (post.sourceName || sourceUrl) ? (
          <div className="mt-8 flex flex-col gap-4 border-l-2 border-[#ff4d00] bg-[#121316] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
                {locale === 'tr'
                  ? 'FSEK KAYNAK ATIF KUTUSU'
                  : 'SOURCE ATTRIBUTION (5846 FSEK)'}
              </p>
              <p className="text-sm text-[#f0ede6]/90">
                {locale === 'tr'
                  ? `Bu özgün özet, ${post.sourceName ?? 'ilgili birincil kaynak'} duyurusundan derlenmiştir.`
                  : `This original brief summarizes an announcement published by ${post.sourceName ?? 'the primary source'}.`}
              </p>
            </div>
            {sourceUrl ? (
              <a
                href={sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-[2px] border border-[#ff4d00] bg-[#ff4d00] px-3.5 py-2 font-mono text-[11px] font-semibold tracking-[0.12em] text-[#0a0b0c] uppercase transition-colors hover:bg-[#f0ede6] hover:border-[#f0ede6]"
              >
                <span>{dict.blog.readSource}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            ) : null}
          </div>
        ) : null}

        <div className="mt-12">
          <MarkdownArticleClient
            html={html}
            toc={toc}
            tocTitle={dict.blog.tocTitle}
            copyLabel={dict.blog.copyCode}
            copiedLabel={dict.blog.copiedCode}
          />
        </div>

        {post.playgroundPreset ? (
          <section className="mt-14">
            <InteractivePlayground
              key={post.slug}
              locale={locale}
              initialPreset={post.playgroundPreset}
            />
          </section>
        ) : null}

        {relatedProjects.length > 0 ? (
          <section className="mt-12 space-y-4">
            <h2 className="font-mono text-xs tracking-[0.18em] text-[#ff4d00] uppercase">
              {`// ${dict.blog.relatedProjects}`}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {relatedProjects.map((project) => (
                <Link
                  key={project.id}
                  href={localizeHref(
                    locale,
                    `/projeler/${encodeURIComponent(project.slug)}`
                  )}
                  className="group block rounded-[2px] border border-[#f0ede6]/14 bg-[#121316]/80 p-5 transition-colors hover:border-[#ff4d00]"
                >
                  <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.14em] text-[#8a8984] uppercase">
                    <span>{`${dict.projects.categories[project.category]} / ${project.year}`}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#ff4d00]" />
                  </div>
                  <p className="font-display mt-2 text-lg font-semibold text-[#f0ede6] transition-colors group-hover:text-[#ff4d00]">
                    {project.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#8a8984]">
                    {project.tagline}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        {/* Share Bar */}
        <section className="mt-14">
          <ShareBar locale={locale} slug={post.slug} title={post.title} />
        </section>

        {/* Restrained AS-IS Content & Code Disclaimer */}
        <footer className="mt-8 pt-2">
          <div className="flex items-start gap-3 text-xs leading-relaxed text-[#8a8984]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#8a8984]" />
            <p>
              {locale === 'tr'
                ? 'Bu içerik ve örnek kod parçaları kişisel mühendislik görüşlerini yansıtır; bilgilendirme amacıyla "olduğu gibi" (AS-IS) paylaşılmıştır ve yatırım, hukuki veya tıbbi tavsiye niteliği taşımaz. '
                : 'This article and accompanying code snippets reflect personal engineering opinions, are provided "as is" (AS-IS) for informational purposes, and do not constitute investment, legal, or medical advice. '}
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
    </>
  );
}
