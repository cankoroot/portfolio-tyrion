import { localizeHref } from '@/lib/i18n';
import { getPosts } from '@/lib/repositories';
import { SITE_CONFIG } from '@/lib/site-config';
import { safeExternalUrl } from '@/lib/utils';
import type { Locale, LocalizedPost } from '@/types/content';

function stripXmlControlChars(input: string): string {
  return input.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\ufffe\uffff]/g, '');
}

function escapeXml(input: string): string {
  return stripXmlControlChars(input)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

interface FeedEntry {
  locale: Locale;
  post: LocalizedPost;
  timestamp: number;
}

export async function GET() {
  const baseUrl = SITE_CONFIG.siteUrl.replace(/\/+$/, '');
  const selfUrl = `${baseUrl}/rss.xml`;

  const [trPosts, enPosts] = await Promise.all([
    getPosts('tr'),
    getPosts('en'),
  ]);

  const combined: FeedEntry[] = [
    ...trPosts.map((post) => ({
      locale: 'tr' as const,
      post,
      timestamp: Number.isNaN(Date.parse(post.publishedAt))
        ? 0
        : Date.parse(post.publishedAt),
    })),
    ...enPosts.map((post) => ({
      locale: 'en' as const,
      post,
      timestamp: Number.isNaN(Date.parse(post.publishedAt))
        ? 0
        : Date.parse(post.publishedAt),
    })),
  ].sort((a, b) => b.timestamp - a.timestamp);

  const lastBuildDate =
    combined[0]?.timestamp
      ? new Date(combined[0].timestamp).toUTCString()
      : new Date().toUTCString();

  const itemsXml = combined
    .map(({ locale, post }) => {
      const link = `${baseUrl}${localizeHref(
        locale,
        `/blog/${encodeURIComponent(post.slug)}`
      )}`;
      const pubDate = Number.isNaN(Date.parse(post.publishedAt))
        ? new Date().toUTCString()
        : new Date(post.publishedAt).toUTCString();

      let description = post.excerpt;
      if (post.type === 'NEWS') {
        const sourceUrl = safeExternalUrl(post.sourceUrl);
        const safeHttpsSource =
          sourceUrl && sourceUrl.startsWith('https://') ? sourceUrl : null;
        if (post.sourceName && safeHttpsSource) {
          description = `${post.excerpt} (${locale === 'tr' ? 'Kaynak' : 'Source'}: ${post.sourceName} — ${safeHttpsSource})`;
        } else if (post.sourceName) {
          description = `${post.excerpt} (${locale === 'tr' ? 'Kaynak' : 'Source'}: ${post.sourceName})`;
        }
      }

      const categoryTags = [
        `<category>${escapeXml(post.type)}</category>`,
        ...post.tags
          .slice(0, 6)
          .map((tag) => `<category>${escapeXml(tag)}</category>`),
      ].join('');

      return [
        '    <item>',
        `      <title>${escapeXml(`[${locale.toUpperCase()}] ${post.title}`)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `      <pubDate>${escapeXml(pubDate)}</pubDate>`,
        `      <description>${escapeXml(description)}</description>`,
        `      ${categoryTags}`,
        '    </item>',
      ].join('\n');
    })
    .join('\n');

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${escapeXml(`${SITE_CONFIG.name} — Engineering Journal`)}</title>`,
    `    <link>${escapeXml(baseUrl)}</link>`,
    `    <description>${escapeXml(
      'Original technical articles and brief attributed news summaries reflecting personal engineering opinions, provided AS-IS for informational purposes.'
    )}</description>`,
    `    <copyright>${escapeXml(
      `© ${new Date().getUTCFullYear()} ${SITE_CONFIG.name}`
    )}</copyright>`,
    `    <lastBuildDate>${escapeXml(lastBuildDate)}</lastBuildDate>`,
    `    <atom:link href="${escapeXml(selfUrl)}" rel="self" type="application/rss+xml" />`,
    itemsXml,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
