import * as React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProjectArchiveClient } from '@/components/projects/ProjectArchiveClient';
import { SectionHeader } from '@/components/ui/section-header';
import { isValidLocale, mergeDictionary } from '@/lib/i18n';
import { getProjects, getSiteConfig } from '@/lib/repositories';
import { buildPageMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const siteConfig = await getSiteConfig();
  const dict = mergeDictionary(locale, siteConfig.copyOverrides).projects;
  return buildPageMetadata({
    locale,
    path: '/projeler',
    title: dict.title,
    description: dict.description,
  });
}

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const [projects, siteConfig] = await Promise.all([
    getProjects(locale),
    getSiteConfig(),
  ]);
  const dict = mergeDictionary(locale, siteConfig.copyOverrides).projects;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-28 pt-28 sm:px-6 sm:pt-32 lg:px-8">
      <SectionHeader
        index="02 //"
        title={dict.title}
        description={dict.description}
        className="border-b-0 pb-2"
      />
      <div className="mt-8">
        <React.Suspense
          fallback={
            <div className="h-64 rounded-[2px] border border-[#f0ede6]/12 bg-[#121316]/60" />
          }
        >
          <ProjectArchiveClient locale={locale} projects={projects} />
        </React.Suspense>
      </div>
    </div>
  );
}
