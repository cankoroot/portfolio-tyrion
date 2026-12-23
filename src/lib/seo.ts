import type { Metadata } from 'next';
import { SITE_CONFIG } from '@/lib/site-config';
import type { Locale } from '@/types/content';

export interface BuildPageMetadataInput {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  type?: 'website' | 'article';
  publishedTime?: string;
  tags?: string[];
}

function normalizePath(path: string): string {
  const trimmed = path.trim();
  if (!trimmed || trimmed === '/') {
    return '';
  }
  const withLeadingSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeadingSlash.replace(/\/+$/, '');
}

export function buildPageMetadata({
  locale,
  path,
  title,
  description,
  type = 'website',
  publishedTime,
  tags,
}: BuildPageMetadataInput): Metadata {
  const normalized = normalizePath(path);
  const canonicalPath = `/${locale}${normalized}`;
  const ogLocale = locale === 'tr' ? 'tr_TR' : 'en_US';
  const alternateLocale = locale === 'tr' ? ['en_US'] : ['tr_TR'];

  const openGraph: Metadata['openGraph'] =
    type === 'article'
      ? {
          type: 'article',
          locale: ogLocale,
          alternateLocale,
          url: canonicalPath,
          siteName: SITE_CONFIG.name,
          title,
          description,
          ...(publishedTime ? { publishedTime } : {}),
          ...(tags && tags.length > 0 ? { tags } : {}),
        }
      : {
          type: 'website',
          locale: ogLocale,
          alternateLocale,
          url: canonicalPath,
          siteName: SITE_CONFIG.name,
          title,
          description,
        };

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
      languages: {
        tr: `/tr${normalized}`,
        en: `/en${normalized}`,
      },
    },
    openGraph,
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}
