import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ChangelogTimelineClient } from '@/components/changelog/ChangelogTimelineClient';
import { SectionHeader } from '@/components/ui/section-header';
import { getDictionary, isValidLocale } from '@/lib/i18n';
import { getChangelogs } from '@/lib/repositories';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dict = getDictionary(locale).changelog;
  return {
    title: dict.title,
    description: dict.description,
  };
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

  const dict = getDictionary(locale).changelog;
  const entries = await getChangelogs(locale);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-28 pt-28 sm:px-6 sm:pt-32 lg:px-8">
      <SectionHeader
        index="04 //"
        title={dict.title}
        description={dict.description}
        className="pb-6"
      />
      <div className="mt-10">
        <ChangelogTimelineClient locale={locale} entries={entries} />
      </div>
    </div>
  );
}
