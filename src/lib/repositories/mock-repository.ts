import { randomUUID } from 'node:crypto';
import nowData from '@/data/now.json';
import {
  getArchitectureGraph,
  getPostPlaygroundPreset,
  getPostRelatedProjectSlugs,
  getProjectAdrs,
  getProjectGallery,
  getProjectPlaygroundPreset,
  getProjectRelatedChangelogVersions,
  getProjectRelatedPostSlugs,
} from '@/lib/architecture-graphs';
import {
  MOCK_CHANGELOGS,
  MOCK_POSTS,
  MOCK_PROJECTS,
  type MockChangelogRecord,
  type MockPostRecord,
  type MockProjectRecord,
} from '@/lib/mock-data';
import {
  DEFAULT_SIDE_QUESTS,
  DEFAULT_SITE_CONFIG,
  DEFAULT_SITE_QUOTES,
  normalizeStickerColor,
} from '@/lib/default-site-config';
import { safeExternalUrl, safeMediaPath } from '@/lib/utils';
import type {
  ContactMessageInput,
  Locale,
  LocalizedChangelog,
  LocalizedPost,
  LocalizedProject,
  LocalizedQuote,
  LocalizedSideQuest,
  SiteConfigData,
  SiteNowData,
  SiteNowStatusMode,
} from '@/types/content';
import type {
  ChangelogQueryOptions,
  ContentRepository,
  PostQueryOptions,
  ProjectQueryOptions,
} from './types';

function mapProject(
  record: MockProjectRecord,
  locale: Locale
): LocalizedProject {
  return {
    id: record.id,
    slug: record.slug,
    title: locale === 'tr' ? record.titleTr : record.titleEn,
    tagline: locale === 'tr' ? record.taglineTr : record.taglineEn,
    summary: locale === 'tr' ? record.summaryTr : record.summaryEn,
    architecture:
      locale === 'tr' ? record.architectureTr : record.architectureEn,
    highlights: locale === 'tr' ? record.highlightsTr : record.highlightsEn,
    category: record.category,
    techStack: record.techStack,
    coverImage: safeMediaPath(record.coverImage),
    liveUrl: safeExternalUrl(record.liveUrl),
    githubUrl: safeExternalUrl(record.githubUrl),
    year: record.year,
    status: record.status,
    metrics: record.metrics.map((metric) => ({
      label: locale === 'tr' ? metric.labelTr : metric.labelEn,
      value: metric.value,
    })),
    whyIBuiltIt:
      locale === 'tr'
        ? record.whyIBuiltItTr?.trim() || null
        : record.whyIBuiltItEn?.trim() || record.whyIBuiltItTr?.trim() || null,
    stickerEnabled: Boolean(record.stickerEnabled),
    stickerText: record.stickerText?.trim() || null,
    stickerColor: normalizeStickerColor(record.stickerColor),
    featured: record.featured,
    sortOrder: record.sortOrder,
    architectureGraph: getArchitectureGraph(record.slug),
    playgroundPreset: getProjectPlaygroundPreset(record.slug),
    adrs: getProjectAdrs(record.slug, locale),
    gallery: getProjectGallery(record.slug, locale),
    relatedPostSlugs: getProjectRelatedPostSlugs(record.slug),
    relatedChangelogVersions: getProjectRelatedChangelogVersions(record.slug),
  };
}

function mapPost(record: MockPostRecord, locale: Locale): LocalizedPost {
  return {
    id: record.id,
    slug: record.slug,
    title: locale === 'tr' ? record.titleTr : record.titleEn,
    excerpt: locale === 'tr' ? record.excerptTr : record.excerptEn,
    content: locale === 'tr' ? record.contentTr : record.contentEn,
    type: record.type,
    tags: record.tags,
    readingTimeMin: record.readingTimeMin,
    sourceName: record.sourceName,
    sourceUrl: safeExternalUrl(record.sourceUrl),
    featured: record.featured,
    publishedAt: record.publishedAt,
    playgroundPreset: getPostPlaygroundPreset(record.slug),
    relatedProjectSlugs: getPostRelatedProjectSlugs(record.slug),
  };
}

function mapChangelog(
  record: MockChangelogRecord,
  locale: Locale
): LocalizedChangelog {
  return {
    id: record.id,
    version: record.version,
    title: locale === 'tr' ? record.titleTr : record.titleEn,
    summary: locale === 'tr' ? record.summaryTr : record.summaryEn,
    details: locale === 'tr' ? record.detailsTr : record.detailsEn,
    type: record.type,
    tags: record.tags,
    releasedAt: record.releasedAt,
  };
}

export class MockContentRepository implements ContentRepository {
  async getProjects(
    locale: Locale,
    options?: ProjectQueryOptions
  ): Promise<LocalizedProject[]> {
    let rows = MOCK_PROJECTS.filter((row) => row.published);

    if (options?.category) {
      rows = rows.filter((row) => row.category === options.category);
    }

    if (options?.featuredOnly) {
      rows = rows.filter((row) => row.featured);
    }

    rows = [...rows].sort((a, b) => a.sortOrder - b.sortOrder);

    if (options?.limit && options.limit > 0) {
      rows = rows.slice(0, options.limit);
    }

    return rows.map((row) => mapProject(row, locale));
  }

  async getProjectBySlug(
    locale: Locale,
    slug: string
  ): Promise<LocalizedProject | null> {
    const match = MOCK_PROJECTS.find(
      (row) => row.published && row.slug === slug
    );
    return match ? mapProject(match, locale) : null;
  }

  async getPosts(
    locale: Locale,
    options?: PostQueryOptions
  ): Promise<LocalizedPost[]> {
    let rows = MOCK_POSTS.filter((row) => row.published);

    if (options?.type) {
      rows = rows.filter((row) => row.type === options.type);
    }

    if (options?.tag) {
      const normalized = options.tag.toLowerCase();
      rows = rows.filter((row) =>
        row.tags.some((tag) => tag.toLowerCase() === normalized)
      );
    }

    if (options?.featuredOnly) {
      rows = rows.filter((row) => row.featured);
    }

    rows = [...rows].sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );

    if (options?.limit && options.limit > 0) {
      rows = rows.slice(0, options.limit);
    }

    return rows.map((row) => mapPost(row, locale));
  }

  async getPostBySlug(
    locale: Locale,
    slug: string
  ): Promise<LocalizedPost | null> {
    const match = MOCK_POSTS.find((row) => row.published && row.slug === slug);
    return match ? mapPost(match, locale) : null;
  }

  async getChangelogs(
    locale: Locale,
    options?: ChangelogQueryOptions
  ): Promise<LocalizedChangelog[]> {
    let rows = MOCK_CHANGELOGS.filter((row) => row.published);

    if (options?.type) {
      rows = rows.filter((row) => row.type === options.type);
    }

    rows = [...rows].sort(
      (a, b) =>
        new Date(b.releasedAt).getTime() - new Date(a.releasedAt).getTime()
    );

    if (options?.limit && options.limit > 0) {
      rows = rows.slice(0, options.limit);
    }

    return rows.map((row) => mapChangelog(row, locale));
  }

  async getSiteNow(): Promise<SiteNowData | null> {
    const mode = nowData.statusMode;
    const statusMode: SiteNowStatusMode =
      mode === 'coding' || mode === 'available' || mode === 'afk' ? mode : 'auto';
    return {
      slug: 'default',
      activeProject: {
        tr: nowData.activeProject.name,
        en: nowData.activeProject.name,
        slug: nowData.activeProject.slug,
        descTr: nowData.activeProject.description.tr,
        descEn: nowData.activeProject.description.en,
        progress: nowData.activeProject.progress,
      },
      reading: {
        title: nowData.reading.title,
        author: nowData.reading.author,
        url: safeExternalUrl(nowData.reading.url),
      },
      movie: {
        title: nowData.movie?.title ?? '',
        directorYear: nowData.movie?.directorYear ?? '',
      },
      language: {
        name: nowData.language?.name ?? '',
        note: nowData.language?.note ?? '',
      },
      learning: {
        tech: nowData.learning.topic,
        noteTr: nowData.learning.note.tr,
        noteEn: nowData.learning.note.en,
      },
      statusNote: {
        tr: nowData.statusNote.tr,
        en: nowData.statusNote.en,
      },
      statusMode,
      updatedAt: nowData.updatedAt,
    };
  }

  async getSiteConfig(): Promise<SiteConfigData> {
    return DEFAULT_SITE_CONFIG;
  }

  async getQuotes(locale: Locale): Promise<LocalizedQuote[]> {
    return DEFAULT_SITE_QUOTES.filter((item) => item.active)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((item) => ({
        id: item.id,
        text: locale === 'tr' ? item.textTr : item.textEn || item.textTr,
        author: item.author || null,
        sortOrder: item.sortOrder,
      }));
  }

  async getSideQuests(locale: Locale): Promise<LocalizedSideQuest[]> {
    return DEFAULT_SIDE_QUESTS.filter((item) => item.published)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((item) => ({
        id: item.id,
        slug: item.slug,
        title: locale === 'tr' ? item.titleTr : item.titleEn || item.titleTr,
        summary:
          locale === 'tr' ? item.summaryTr : item.summaryEn || item.summaryTr,
        kind: item.kind,
        badge: item.badge,
        techStack: item.techStack,
        linkUrl: safeExternalUrl(item.linkUrl),
        sortOrder: item.sortOrder,
      }));
  }

  async createContactMessage(
    _input: ContactMessageInput
  ): Promise<{ id: string }> {
    // Safe no-op in mock mode: never log or persist PII to stdout or disk.
    void _input;
    return { id: randomUUID() };
  }
}
