import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { KineticHeading } from '@/components/animations/KineticHeading';
import { ChangelogTimelineClient } from '@/components/changelog/ChangelogTimelineClient';
import { NowWidget } from '@/components/ui/NowWidget';
import { isValidLocale, mergeDictionary } from '@/lib/i18n';
import { getChangelogs, getSiteConfig, getSiteNow } from '@/lib/repositories';
import { buildPageMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const siteConfig = await getSiteConfig();
  const dict = mergeDictionary(locale, siteConfig.copyOverrides).changelog;
  return buildPageMetadata({
    locale,
    path: '/gunluk',
    title: dict.title,
    description: dict.description,
  });
}

export default async function ChangelogPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const [entries, siteNow, siteConfig] = await Promise.all([
    getChangelogs(locale),
    getSiteNow(),
    getSiteConfig(),
  ]);
  const dict = mergeDictionary(locale, siteConfig.copyOverrides).changelog;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-28 pt-28 sm:px-6 sm:pt-32 lg:px-8">
      <header className="border-b border-[#f0ede6]/12 pb-6">
        <p className="font-mono text-xs tracking-[0.18em] text-[#ff4d00] uppercase">
          {'04 //'}
        </p>
        <KineticHeading
          as="h1"
          intensity={0.7}
          className="font-display mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#f0ede6] sm:text-5xl"
        >
          {dict.title}
        </KineticHeading>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#8a8984] sm:text-base">
          {dict.description}
        </p>
      </header>

      <section className="mt-10 border-b border-[#f0ede6]/12 pb-12">
        <NowWidget locale={locale} data={siteNow} />
      </section>

      <div className="mt-10">
        <ChangelogTimelineClient locale={locale} entries={entries} />
      </div>
    </div>
  );
}
