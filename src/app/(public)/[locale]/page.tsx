import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, ArrowUpRight, Cpu, Globe, Smartphone } from 'lucide-react';
import { KineticHeading } from '@/components/animations/KineticHeading';
import { KineticTicker } from '@/components/animations/KineticTicker';
import { Magnetic } from '@/components/animations/Magnetic';
import { MaskedText } from '@/components/animations/MaskedText';
import { Reveal } from '@/components/animations/Reveal';
import { CompactNowStrip } from '@/components/home/CompactNowStrip';
import { SideQuestsSection } from '@/components/home/SideQuestsSection';
import { WhoamiSection } from '@/components/home/WhoamiSection';
import { ProjectIndexPortal } from '@/components/projects/ProjectIndexPortal';
import { JsonLd } from '@/components/seo/JsonLd';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { HardwareModule } from '@/components/ui/hardware-module';
import { NowWidget } from '@/components/ui/NowWidget';
import { SectionHeader } from '@/components/ui/section-header';
import { isValidLocale, localizeHref, mergeDictionary } from '@/lib/i18n';
import {
  getChangelogs,
  getPosts,
  getProjects,
  getSideQuests,
  getSiteConfig,
  getSiteNow,
} from '@/lib/repositories';
import { buildPageMetadata } from '@/lib/seo';
import { SITE_CONFIG } from '@/lib/site-config';
import { formatDate, safeExternalUrl } from '@/lib/utils';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const siteConfig = await getSiteConfig();
  const meta = mergeDictionary(locale, siteConfig.copyOverrides).meta;
  return buildPageMetadata({
    locale,
    path: '',
    title: meta.siteTitle,
    description: meta.siteDescription,
  });
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const [projects, posts, changelogs, siteNow, siteConfig, sideQuests] =
    await Promise.all([
      getProjects(locale, undefined, false, 4),
      getPosts(locale, undefined, undefined, false, 5),
      getChangelogs(locale, undefined, 4),
      getSiteNow(),
      getSiteConfig(),
      getSideQuests(locale),
    ]);
  const dict = mergeDictionary(locale, siteConfig.copyOverrides);

  const leadPost = posts.find((post) => post.featured) ?? posts[0] ?? null;
  const secondaryPosts = leadPost
    ? posts.filter((post) => post.id !== leadPost.id)
    : posts;
  const articles = secondaryPosts.filter((post) => post.type === 'ARTICLE');
  const newsBriefs = secondaryPosts.filter((post) => post.type === 'NEWS');

  const tickerItems =
    locale === 'tr'
      ? [
          'FULL-STACK WEB',
          'SİSTEM MİMARİSİ',
          'MOBİL UYGULAMA',
          'POSTGRESQL & RLS',
          'FLUTTER / REACT NATIVE',
          'WEBGL & GLSL',
        ]
      : [
          'FULL-STACK WEB',
          'SYSTEMS ARCHITECTURE',
          'MOBILE ENGINEERING',
          'POSTGRESQL & RLS',
          'FLUTTER / REACT NATIVE',
          'WEBGL & GLSL',
        ];

  const pillars = [
    {
      index: '01',
      icon: Globe,
      title: 'Full-Stack Web',
      body:
        locale === 'tr'
          ? 'Next.js App Router, React 19 ve uçtan uca tip güvenli veri sözleşmeleriyle hızlı, net arayüzler.'
          : 'Fast, stripped-back web products engineered with Next.js App Router, React 19, and strict typed contracts.',
      stack: 'React / Next.js / TypeScript',
    },
    {
      index: '02',
      icon: Cpu,
      title: locale === 'tr' ? 'Sistem Mimarisi' : 'Systems Architecture',
      body:
        locale === 'tr'
          ? 'PostgreSQL şema disiplini, RLS izolasyonu, broker gerektirmeyen kuyruklar ve ölçülebilir SLO hedefleri.'
          : 'Relational schema discipline, PostgreSQL RLS isolation, brokerless queues, and measurable SLO targets.',
      stack: 'Python / PostgreSQL / REST',
    },
    {
      index: '03',
      icon: Smartphone,
      title: locale === 'tr' ? 'Mobil Uygulama' : 'Mobile Engineering',
      body:
        locale === 'tr'
          ? 'Flutter ve React Native üzerinde çevrimdışı öncelikli SQLite motoru ve çakışma kontrollü delta eşitleme.'
          : 'Offline-first SQLite storage and deterministic delta sync across Flutter and React Native.',
      stack: 'Flutter / Dart / React Native',
    },
  ];

  const sameAs = [
    safeExternalUrl(SITE_CONFIG.social.github),
    safeExternalUrl(SITE_CONFIG.social.linkedin),
  ].filter((url): url is string => Boolean(url));

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: SITE_CONFIG.name,
        url: `${SITE_CONFIG.siteUrl}/${locale}`,
        inLanguage: locale === 'tr' ? 'tr-TR' : 'en-US',
        description: dict.meta.siteDescription,
      },
      {
        '@type': 'Person',
        name: SITE_CONFIG.name,
        alternateName: SITE_CONFIG.handle,
        jobTitle: SITE_CONFIG.role[locale],
        url: SITE_CONFIG.siteUrl,
        sameAs,
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Adana / Sakarya',
          addressCountry: 'TR',
        },
        affiliation: {
          '@type': 'CollegeOrUniversity',
          name: 'Sakarya Uygulamalı Bilimler Üniversitesi',
        },
      },
    ],
  };

  return (
    <div className="relative">
      <JsonLd data={structuredData} />
      {/* ACT 0 — Unobstructed Full-Viewport Hero (persistent 3D stage lives in layout) */}
      <section
        data-cursor="pulse"
        data-atmosphere="carbon"
        className="relative z-10 flex min-h-[100svh] w-full flex-col justify-between px-4 pb-8 pt-28 sm:px-6 lg:px-8"
      >
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between font-mono text-[10px] tracking-[0.18em] text-[#8a8984] uppercase sm:text-[11px]">
          <span className="inline-flex items-center gap-2 text-[#f0ede6]">
            <span className="h-1.5 w-1.5 bg-[#ff4d00]" />
            <span>{dict.hero.eyebrow}</span>
          </span>
          <span className="hidden sm:inline">
            37.00° N 35.32° E · 40.76° N 30.38° E
          </span>
        </div>

        <div className="mx-auto my-auto w-full max-w-7xl py-10">
          <div className="max-w-4xl">
            <p className="mb-5 font-mono text-[11px] tracking-[0.18em] text-[#ff4d00] uppercase">
              {`BURAK "${SITE_CONFIG.handle.toUpperCase()}" YALDIZ // ADANA / SAKARYA, TR`}
            </p>
            <KineticHeading
              as="h1"
              intensity={0.8}
              className="font-display text-[clamp(3.3rem,9.5vw,9.2rem)] font-medium leading-[0.92] tracking-[-0.045em] text-[#f0ede6] uppercase"
            >
              <MaskedText
                immediate
                lines={[dict.hero.titleLine1, dict.hero.titleLine2]}
              />
            </KineticHeading>
            <p className="mt-7 max-w-lg text-sm leading-relaxed text-[#f0ede6]/80 sm:text-base">
              {dict.hero.subtitle}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Magnetic>
                <Button asChild size="lg" variant="primary">
                  <Link href={localizeHref(locale, '/projeler')}>
                    <span>{dict.hero.primaryCta}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </Magnetic>
              <Magnetic strength={0.14}>
                <Button asChild size="lg" variant="secondary">
                  <Link href={localizeHref(locale, '/iletisim')}>
                    {dict.hero.secondaryCta}
                  </Link>
                </Button>
              </Magnetic>
            </div>
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-7xl items-center justify-between border-t border-[#f0ede6]/12 pt-4 font-mono text-[10px] tracking-[0.16em] text-[#8a8984] uppercase">
          <span>{SITE_CONFIG.availability[locale]}</span>
          <a
            href="#profile"
            className="shrink-0 text-[#f0ede6] transition-colors hover:text-[#ff4d00]"
          >
            {dict.hero.scrollHint}
          </a>
        </div>
      </section>

      {/* Personal whoami (Ben Kimim) Block directly above Compact Now Strip */}
      <WhoamiSection
        avatarPath={siteConfig.avatar.path}
        tooltip={
          locale === 'tr'
            ? siteConfig.avatar.tooltipTr
            : siteConfig.avatar.tooltipEn
        }
        copy={dict.whoami}
      />

      {/* Compact Monospace "Şu An" Strip */}
      <CompactNowStrip
        locale={locale}
        config={siteConfig}
        labels={dict.now.compactNow}
      />

      {/* ACT 01 // — Profile & Engineering Focus */}
      <section
        id="profile"
        data-atmosphere="engineering"
        className="relative z-10 border-t border-[#f0ede6]/12 bg-[#0a0b0c]/74 backdrop-blur-[2px]"
      >
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-28 lg:px-8">
          <Reveal>
            <SectionHeader
              index="01 //"
              title={dict.about.title}
              description={dict.about.lead}
            />
          </Reveal>

          <div className="mt-12 grid gap-10 lg:grid-cols-12">
            <Reveal className="space-y-5 text-sm leading-relaxed text-[#f0ede6]/85 sm:text-base lg:col-span-5">
              <p>{SITE_CONFIG.bio[locale]}</p>
              <p className="text-[#8a8984]">{dict.about.paragraphs[1]}</p>
              <div className="pt-2">
                <Link
                  href={localizeHref(locale, '/iletisim')}
                  data-cursor="view"
                  className="inline-flex items-center gap-1.5 font-mono text-xs tracking-[0.14em] text-[#ff4d00] uppercase transition-colors hover:text-[#f0ede6]"
                >
                  <span>
                    {locale === 'tr' ? 'Yetenek matrisi & iletişim' : 'Skills matrix & contact'}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Reveal>

            <div className="grid gap-5 sm:grid-cols-3 lg:col-span-7">
              {pillars.map((pillar, idx) => {
                const Icon = pillar.icon;
                return (
                  <Reveal key={pillar.index} delay={idx * 0.06}>
                    <HardwareModule
                      tone="chassis"
                      className="flex h-full flex-col justify-between p-5"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] tracking-[0.16em] text-[#ff4d00]">
                            {`${pillar.index} //`}
                          </span>
                          <Icon className="h-4 w-4 text-[#f0ede6]/75" />
                        </div>
                        <h3 className="font-display mt-6 text-lg font-semibold tracking-[-0.02em] text-[#f0ede6]">
                          {pillar.title}
                        </h3>
                        <p className="mt-2.5 text-xs leading-relaxed text-[#8a8984]">
                          {pillar.body}
                        </p>
                      </div>
                      <p className="mt-6 border-t border-[#f0ede6]/10 pt-3 font-mono text-[10px] tracking-[0.1em] text-[#f0ede6]/70 uppercase">
                        {pillar.stack}
                      </p>
                    </HardwareModule>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Strategic Kinetic Discipline Ticker */}
      <div className="relative z-10">
        <KineticTicker items={tickerItems} />
      </div>

      {/* ACT 02 // — Selected Work (Frameless Typography Index + Preview Portal) */}
      <section
        data-atmosphere="systems"
        className="relative z-10 bg-[#0a0b0c]/78"
      >
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-28 lg:px-8">
          <Reveal>
            <SectionHeader
              index="02 //"
              title={dict.projects.title}
              description={dict.projects.description}
              actionLabel={dict.projects.viewAll}
              actionHref={localizeHref(locale, '/projeler')}
            />
          </Reveal>

          <div className="mt-10">
            <ProjectIndexPortal locale={locale} projects={projects} />
          </div>
        </div>
      </section>

      {/* FOR FUN // Side Quests & Mod Sandbox */}
      <SideQuestsSection quests={sideQuests} copy={dict.sideQuests} />

      {/* ACT 03 // — Editorial Lead Story + Articles & News Telegraph */}
      <section
        data-atmosphere="writing"
        className="relative z-10 border-t border-[#f0ede6]/12 bg-[#0a0b0c]/82"
      >
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-28 lg:px-8">
          <Reveal>
            <SectionHeader
              index="03 //"
              title={dict.blog.title}
              description={dict.blog.description}
              actionLabel={dict.blog.viewAll}
              actionHref={localizeHref(locale, '/blog')}
            />
          </Reveal>

          {leadPost ? (
            <Reveal className="mt-10 border-b border-[#f0ede6]/12 pb-10">
              <Link
                href={localizeHref(locale, `/blog/${encodeURIComponent(leadPost.slug)}`)}
                data-cursor="read"
                className="group block"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <Badge variant="signal">{dict.blog.leadStory}</Badge>
                  <time className="font-mono text-[11px] text-[#8a8984]">
                    {formatDate(leadPost.publishedAt, locale)}
                  </time>
                  <span className="font-mono text-[11px] text-[#8a8984]">
                    / {leadPost.readingTimeMin} {dict.blog.readingTimeSuffix}
                  </span>
                  {leadPost.type === 'NEWS' && leadPost.sourceName ? (
                    <span className="font-mono text-[10px] tracking-[0.12em] text-[#ff4d00] uppercase">
                      / {dict.blog.sourceLabel}: {leadPost.sourceName}
                    </span>
                  ) : null}
                </div>
                <h3 className="font-display mt-4 max-w-4xl text-3xl font-semibold leading-[1.06] tracking-[-0.03em] text-[#f0ede6] transition-colors group-hover:text-[#ff4d00] sm:text-5xl">
                  {leadPost.title}
                </h3>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#8a8984] sm:text-base">
                  {leadPost.excerpt}
                </p>
              </Link>
            </Reveal>
          ) : null}

          <div className="mt-10 grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="mb-3 font-mono text-[10px] tracking-[0.18em] text-[#8a8984] uppercase">
                {dict.blog.articlesLabel}
              </p>
              <div className="divide-y divide-[#f0ede6]/12 border-t border-[#f0ede6]/12">
                {articles.map((post) => (
                  <Link
                    key={post.id}
                    href={localizeHref(locale, `/blog/${encodeURIComponent(post.slug)}`)}
                    data-cursor="read"
                    className="group flex flex-col gap-2 py-6"
                  >
                    <div className="flex items-center gap-3 font-mono text-[11px] text-[#8a8984]">
                      <time>{formatDate(post.publishedAt, locale)}</time>
                      <span>/</span>
                      <span>
                        {post.readingTimeMin} {dict.blog.readingTimeSuffix}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-4">
                      <h4 className="font-display text-xl font-medium tracking-[-0.02em] text-[#f0ede6] transition-colors group-hover:text-[#ff4d00] sm:text-2xl">
                        {post.title}
                      </h4>
                      <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-[#8a8984] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#ff4d00]" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <aside className="lg:col-span-4 lg:border-l lg:border-[#f0ede6]/12 lg:pl-8">
              <p className="mb-3 font-mono text-[10px] tracking-[0.18em] text-[#ff4d00] uppercase">
                {dict.blog.telegraphLabel}
              </p>
              <div className="divide-y divide-[#f0ede6]/10 border-t border-[#f0ede6]/12">
                {newsBriefs.map((item) => (
                  <Link
                    key={item.id}
                    href={localizeHref(locale, `/blog/${encodeURIComponent(item.slug)}`)}
                    data-cursor="read"
                    className="group block space-y-2 py-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.12em] uppercase">
                      <time className="text-[#8a8984]">
                        {formatDate(item.publishedAt, locale)}
                      </time>
                      {item.sourceName ? (
                        <span className="text-[#ff4d00]">{item.sourceName}</span>
                      ) : null}
                    </div>
                    <h4 className="text-sm font-medium leading-snug text-[#f0ede6] transition-colors group-hover:text-[#ff4d00]">
                      {item.title}
                    </h4>
                  </Link>
                ))}
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* ACT 04 // — Now Snapshot & Compact Engineering Git-Log Preview */}
      <section
        data-atmosphere="signal"
        className="relative z-10 border-t border-[#f0ede6]/12 bg-[#0a0b0c]/86"
      >
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <Reveal>
            <NowWidget locale={locale} data={siteNow} />
          </Reveal>
        </div>
      </section>

      <section
        data-atmosphere="engineering"
        className="relative z-10 border-t border-[#f0ede6]/12 bg-[#0a0b0c]/88"
      >
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-28 lg:px-8">
          <Reveal>
            <SectionHeader
              index="04 //"
              title={dict.changelog.title}
              description={dict.changelog.description}
              actionLabel={dict.changelog.viewAll}
              actionHref={localizeHref(locale, '/gunluk')}
            />
          </Reveal>

          <div className="mt-10 divide-y divide-[#f0ede6]/12 border-y border-[#f0ede6]/12">
            {changelogs.map((entry) => (
              <Link
                key={entry.id}
                href={localizeHref(locale, `/gunluk#release-${encodeURIComponent(entry.version)}`)}
                data-cursor="view"
                className="group grid gap-3 py-5 md:grid-cols-12 md:items-baseline"
              >
                <div className="flex items-center gap-3 md:col-span-3">
                  <span className="h-1.5 w-1.5 bg-[#ff4d00]" aria-hidden="true" />
                  <span className="font-mono text-xs font-medium text-[#ff4d00]">
                    {entry.version}
                  </span>
                  <Badge variant={entry.type === 'FEATURE' ? 'signal' : 'default'}>
                    {dict.changelog.types[entry.type]}
                  </Badge>
                </div>
                <div className="md:col-span-7">
                  <h3 className="text-sm font-medium text-[#f0ede6] transition-colors group-hover:text-[#ff4d00] sm:text-base">
                    {entry.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#8a8984] sm:text-sm">
                    {entry.summary}
                  </p>
                </div>
                <time className="font-mono text-[11px] text-[#8a8984] md:col-span-2 md:text-right">
                  {formatDate(entry.releasedAt, locale)}
                </time>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
