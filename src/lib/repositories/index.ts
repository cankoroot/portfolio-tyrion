import 'server-only';
import { cache } from 'react';
import { getPrismaClient, hasDatabaseUrl } from '@/lib/db';
import { localizeHref } from '@/lib/i18n';
import type {
  ChangelogType,
  Locale,
  LocalizedQuote,
  LocalizedSideQuest,
  PostType,
  ProjectCategory,
  SearchIndexItem,
  SiteConfigData,
  SiteNowData,
} from '@/types/content';
import { MockContentRepository } from './mock-repository';
import { PrismaContentRepository } from './prisma-repository';
import type { ContentRepository } from './types';

export function hasDatabase(): boolean {
  return hasDatabaseUrl();
}

const mockRepository = new MockContentRepository();

export function getRepository(): ContentRepository {
  const prisma = getPrismaClient();
  if (prisma) {
    return new PrismaContentRepository(prisma);
  }
  return mockRepository;
}

async function withDbFallback<T>(
  primary: () => Promise<T>,
  fallback: () => Promise<T>
): Promise<T> {
  if (!hasDatabaseUrl()) {
    return fallback();
  }
  try {
    return await primary();
  } catch {
    // Only fall back to mock/static data on actual DB connection/query failure.
    // Never fall back when the DB responds with an intentional empty [] or null.
    return fallback();
  }
}

export const getProjects = cache(
  async (
    locale: Locale,
    category?: ProjectCategory,
    featuredOnly?: boolean,
    limit?: number
  ) =>
    withDbFallback(
      () =>
        getRepository().getProjects(locale, { category, featuredOnly, limit }),
      () => mockRepository.getProjects(locale, { category, featuredOnly, limit })
    )
);

export const getProjectBySlug = cache(async (locale: Locale, slug: string) =>
  withDbFallback(
    () => getRepository().getProjectBySlug(locale, slug),
    () => mockRepository.getProjectBySlug(locale, slug)
  )
);

export const getPosts = cache(
  async (
    locale: Locale,
    type?: PostType,
    tag?: string,
    featuredOnly?: boolean,
    limit?: number
  ) =>
    withDbFallback(
      () => getRepository().getPosts(locale, { type, tag, featuredOnly, limit }),
      () => mockRepository.getPosts(locale, { type, tag, featuredOnly, limit })
    )
);

export const getPostBySlug = cache(async (locale: Locale, slug: string) =>
  withDbFallback(
    () => getRepository().getPostBySlug(locale, slug),
    () => mockRepository.getPostBySlug(locale, slug)
  )
);

export const getChangelogs = cache(
  async (locale: Locale, type?: ChangelogType, limit?: number) =>
    withDbFallback(
      () => getRepository().getChangelogs(locale, { type, limit }),
      () => mockRepository.getChangelogs(locale, { type, limit })
    )
);

export const getSiteNow = cache(
  async (): Promise<SiteNowData | null> =>
    withDbFallback(
      () => getRepository().getSiteNow(),
      () => mockRepository.getSiteNow()
    )
);

export const getSiteConfig = cache(
  async (): Promise<SiteConfigData> =>
    withDbFallback(
      () => getRepository().getSiteConfig(),
      () => mockRepository.getSiteConfig()
    )
);

export const getQuotes = cache(
  async (locale: Locale): Promise<LocalizedQuote[]> =>
    withDbFallback(
      () => getRepository().getQuotes(locale),
      () => mockRepository.getQuotes(locale)
    )
);

export const getSideQuests = cache(
  async (locale: Locale): Promise<LocalizedSideQuest[]> =>
    withDbFallback(
      () => getRepository().getSideQuests(locale),
      () => mockRepository.getSideQuests(locale)
    )
);

export const getSearchIndex = cache(
  async (locale: Locale): Promise<SearchIndexItem[]> => {
    const [projects, posts, changelogs] = await Promise.all([
      getProjects(locale),
      getPosts(locale),
      getChangelogs(locale),
    ]);

    const items: SearchIndexItem[] = [
      ...projects.map((project) => ({
        id: `project:${project.id}`,
        kind: 'project' as const,
        title: project.title,
        subtitle: project.tagline,
        href: localizeHref(locale, `/projeler/${encodeURIComponent(project.slug)}`),
        category: project.category,
        tags: project.techStack,
      })),
      ...posts.map((post) => ({
        id: `post:${post.id}`,
        kind: 'post' as const,
        title: post.title,
        subtitle: post.excerpt,
        href: localizeHref(locale, `/blog/${encodeURIComponent(post.slug)}`),
        category: post.type,
        tags: post.tags,
      })),
      ...changelogs.map((entry) => ({
        id: `changelog:${entry.id}`,
        kind: 'changelog' as const,
        title: `${entry.version} — ${entry.title}`,
        subtitle: entry.summary,
        href: localizeHref(locale, `/gunluk#release-${encodeURIComponent(entry.version)}`),
        category: entry.type,
        tags: entry.tags,
      })),
    ];

    return items;
  }
);
