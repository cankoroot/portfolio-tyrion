import type { MetadataRoute } from 'next';
import { LOCALES } from '@/lib/i18n';
import { getPosts, getProjects } from '@/lib/repositories';
import { SITE_CONFIG } from '@/lib/site-config';

const STATIC_PATHS = [
  '',
  '/projeler',
  '/blog',
  '/gunluk',
  '/cv',
  '/iletisim',
  '/gizlilik',
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_CONFIG.siteUrl.replace(/\/+$/, '');
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of LOCALES) {
    const [projects, posts] = await Promise.all([
      getProjects(locale),
      getPosts(locale),
    ]);

    for (const path of STATIC_PATHS) {
      entries.push({
        url: `${baseUrl}/${locale}${path}`,
        changeFrequency: path === '' ? 'weekly' : 'monthly',
        priority: path === '' ? 1.0 : path === '/gizlilik' ? 0.4 : 0.8,
      });
    }

    for (const project of projects) {
      entries.push({
        url: `${baseUrl}/${locale}/projeler/${encodeURIComponent(project.slug)}`,
        changeFrequency: 'monthly',
        priority: 0.75,
      });
    }

    for (const post of posts) {
      const publishedDate = new Date(post.publishedAt);
      entries.push({
        url: `${baseUrl}/${locale}/blog/${encodeURIComponent(post.slug)}`,
        ...(Number.isNaN(publishedDate.getTime())
          ? {}
          : { lastModified: publishedDate }),
        changeFrequency: 'monthly',
        priority: 0.7,
      });
    }
  }

  return entries;
}
