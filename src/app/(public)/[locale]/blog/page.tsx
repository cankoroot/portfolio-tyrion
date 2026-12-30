import * as React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BlogArchiveClient } from '@/components/blog/BlogArchiveClient';
import { SectionHeader } from '@/components/ui/section-header';
import { isValidLocale, mergeDictionary } from '@/lib/i18n';
import { getPosts, getSiteConfig } from '@/lib/repositories';
import { buildPageMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const siteConfig = await getSiteConfig();
  const dict = mergeDictionary(locale, siteConfig.copyOverrides).blog;
  return buildPageMetadata({
    locale,
    path: '/blog',
    title: dict.title,
    description: dict.description,
  });
}

export default async function BlogPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const [posts, siteConfig] = await Promise.all([
    getPosts(locale),
    getSiteConfig(),
  ]);
  const dict = mergeDictionary(locale, siteConfig.copyOverrides).blog;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-28 pt-28 sm:px-6 sm:pt-32 lg:px-8">
      <SectionHeader
        index="03 //"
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
          <BlogArchiveClient locale={locale} posts={posts} />
        </React.Suspense>
      </div>
    </div>
  );
}
