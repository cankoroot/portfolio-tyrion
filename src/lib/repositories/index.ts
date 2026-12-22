import 'server-only';
import { cache } from 'react';
import { getPrismaClient, hasDatabaseUrl } from '@/lib/db';
import { localizeHref } from '@/lib/i18n';
import type {
  ChangelogType,
  Locale,
  PostType,
  ProjectCategory,
  SearchIndexItem,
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

export const getProjects = cache(
  async (
    locale: Locale,
    category?: ProjectCategory,
    featuredOnly?: boolean,
    limit?: number
  ) => getRepository().getProjects(locale, { category, featuredOnly, limit })
);

export const getProjectBySlug = cache(async (locale: Locale, slug: string) =>
  getRepository().getProjectBySlug(locale, slug)
);

export const getPosts = cache(
  async (
    locale: Locale,
    type?: PostType,
    tag?: string,
    featuredOnly?: boolean,
    limit?: number
  ) => getRepository().getPosts(locale, { type, tag, featuredOnly, limit })
);

export const getPostBySlug = cache(async (locale: Locale, slug: string) =>
  getRepository().getPostBySlug(locale, slug)
);

export const getChangelogs = cache(
  async (locale: Locale, type?: ChangelogType, limit?: number) =>
    getRepository().getChangelogs(locale, { type, limit })
);

export const getSearchIndex = cache(
  async (locale: Locale): Promise<SearchIndexItem[]> => {
    const repo = getRepository();
    const [projects, posts, changelogs] = await Promise.all([
      repo.getProjects(locale),
      repo.getPosts(locale),
      repo.getChangelogs(locale),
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
