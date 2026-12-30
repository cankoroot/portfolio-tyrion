import 'server-only';
import type { PrismaClient } from '@/generated/prisma/client';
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
  DEFAULT_SITE_CONFIG,
  normalizeSideQuestKind,
  normalizeStickerColor,
  sanitizeCopyOverrides,
  sanitizeTerminalCommands,
} from '@/lib/default-site-config';
import { safeAvatarPath, safeExternalUrl, safeMediaPath } from '@/lib/utils';
import type {
  ArchitectureGraphData,
  ContactMessageInput,
  Locale,
  LocalizedChangelog,
  LocalizedPost,
  LocalizedProject,
  LocalizedProjectMetric,
  LocalizedQuote,
  LocalizedSideQuest,
  PlaygroundPresetId,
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

function normalizeLimit(limit: number | undefined): number | undefined {
  if (typeof limit !== 'number' || !Number.isFinite(limit) || limit <= 0) {
    return undefined;
  }
  return Math.min(Math.floor(limit), 100);
}

const VALID_PRESETS = new Set<PlaygroundPresetId>([
  'motion',
  'queue',
  'sync',
  'shader',
  'slo',
  'rag',
  'cli',
  'oracle',
]);

const FALLBACK_LIVE_URLS: Record<string, string> = {
  sentinelmq: 'https://sentinelmq.cankoroot.dev/',
};

function parsePlaygroundPreset(
  raw: string | null | undefined,
  fallback: PlaygroundPresetId | undefined
): PlaygroundPresetId | undefined {
  if (raw && VALID_PRESETS.has(raw as PlaygroundPresetId)) {
    return raw as PlaygroundPresetId;
  }
  return fallback;
}

function parseArchitectureGraph(
  raw: unknown,
  fallback: ArchitectureGraphData | undefined
): ArchitectureGraphData | undefined {
  if (
    typeof raw === 'object' &&
    raw !== null &&
    !Array.isArray(raw) &&
    'nodes' in raw &&
    'edges' in raw &&
    Array.isArray((raw as { nodes: unknown }).nodes) &&
    Array.isArray((raw as { edges: unknown }).edges)
  ) {
    return raw as ArchitectureGraphData;
  }
  return fallback;
}

function parseStatusMode(raw: string | null | undefined): SiteNowStatusMode {
  if (raw === 'coding' || raw === 'available' || raw === 'afk') {
    return raw;
  }
  return 'auto';
}

function parseMetrics(raw: unknown, locale: Locale): LocalizedProjectMetric[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  const parsed: LocalizedProjectMetric[] = [];
  for (const item of raw) {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) {
      continue;
    }
    const candidate = item as Record<string, unknown>;
    const value = typeof candidate.value === 'string' ? candidate.value : null;
    const label =
      locale === 'tr'
        ? typeof candidate.labelTr === 'string'
          ? candidate.labelTr
          : null
        : typeof candidate.labelEn === 'string'
          ? candidate.labelEn
          : null;

    if (label && value) {
      parsed.push({ label, value });
    }
  }
  return parsed;
}

export class PrismaContentRepository implements ContentRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async getProjects(
    locale: Locale,
    options?: ProjectQueryOptions
  ): Promise<LocalizedProject[]> {
    const rows = await this.prisma.project.findMany({
      where: {
        published: true,
        ...(options?.category ? { category: options.category } : {}),
        ...(options?.featuredOnly ? { featured: true } : {}),
      },
      orderBy: [{ sortOrder: 'asc' }, { year: 'desc' }],
      take: normalizeLimit(options?.limit),
      select: {
        id: true,
        slug: true,
        titleTr: true,
        titleEn: true,
        taglineTr: true,
        taglineEn: true,
        summaryTr: true,
        summaryEn: true,
        architectureTr: true,
        architectureEn: true,
        highlightsTr: true,
        highlightsEn: true,
        category: true,
        techStack: true,
        coverImage: true,
        liveUrl: true,
        githubUrl: true,
        year: true,
        status: true,
        metrics: true,
        architectureGraph: true,
        playgroundPreset: true,
        whyIBuiltItTr: true,
        whyIBuiltItEn: true,
        stickerEnabled: true,
        stickerText: true,
        stickerColor: true,
        featured: true,
        sortOrder: true,
      },
    });

    return rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      title: locale === 'tr' ? row.titleTr : row.titleEn,
      tagline: locale === 'tr' ? row.taglineTr : row.taglineEn,
      summary: locale === 'tr' ? row.summaryTr : row.summaryEn,
      architecture: locale === 'tr' ? row.architectureTr : row.architectureEn,
      highlights: locale === 'tr' ? row.highlightsTr : row.highlightsEn,
      category: row.category,
      techStack: row.techStack,
      coverImage: safeMediaPath(row.coverImage),
      liveUrl:
        safeExternalUrl(row.liveUrl) ??
        safeExternalUrl(FALLBACK_LIVE_URLS[row.slug]),
      githubUrl: safeExternalUrl(row.githubUrl),
      year: row.year,
      status: row.status,
      metrics: parseMetrics(row.metrics, locale),
      whyIBuiltIt:
        locale === 'tr'
          ? row.whyIBuiltItTr?.trim() || null
          : row.whyIBuiltItEn?.trim() || row.whyIBuiltItTr?.trim() || null,
      stickerEnabled: row.stickerEnabled,
      stickerText: row.stickerText?.trim() || null,
      stickerColor: normalizeStickerColor(row.stickerColor),
      featured: row.featured,
      sortOrder: row.sortOrder,
      architectureGraph: parseArchitectureGraph(
        row.architectureGraph,
        getArchitectureGraph(row.slug)
      ),
      playgroundPreset: parsePlaygroundPreset(
        row.playgroundPreset,
        getProjectPlaygroundPreset(row.slug)
      ),
      adrs: getProjectAdrs(row.slug, locale),
      gallery: getProjectGallery(row.slug, locale),
      relatedPostSlugs: getProjectRelatedPostSlugs(row.slug),
      relatedChangelogVersions: getProjectRelatedChangelogVersions(row.slug),
    }));
  }

  async getProjectBySlug(
    locale: Locale,
    slug: string
  ): Promise<LocalizedProject | null> {
    const row = await this.prisma.project.findFirst({
      where: {
        slug,
        published: true,
      },
      select: {
        id: true,
        slug: true,
        titleTr: true,
        titleEn: true,
        taglineTr: true,
        taglineEn: true,
        summaryTr: true,
        summaryEn: true,
        architectureTr: true,
        architectureEn: true,
        highlightsTr: true,
        highlightsEn: true,
        category: true,
        techStack: true,
        coverImage: true,
        liveUrl: true,
        githubUrl: true,
        year: true,
        status: true,
        metrics: true,
        architectureGraph: true,
        playgroundPreset: true,
        whyIBuiltItTr: true,
        whyIBuiltItEn: true,
        stickerEnabled: true,
        stickerText: true,
        stickerColor: true,
        featured: true,
        sortOrder: true,
      },
    });

    if (!row) {
      return null;
    }

    return {
      id: row.id,
      slug: row.slug,
      title: locale === 'tr' ? row.titleTr : row.titleEn,
      tagline: locale === 'tr' ? row.taglineTr : row.taglineEn,
      summary: locale === 'tr' ? row.summaryTr : row.summaryEn,
      architecture: locale === 'tr' ? row.architectureTr : row.architectureEn,
      highlights: locale === 'tr' ? row.highlightsTr : row.highlightsEn,
      category: row.category,
      techStack: row.techStack,
      coverImage: safeMediaPath(row.coverImage),
      liveUrl:
        safeExternalUrl(row.liveUrl) ??
        safeExternalUrl(FALLBACK_LIVE_URLS[row.slug]),
      githubUrl: safeExternalUrl(row.githubUrl),
      year: row.year,
      status: row.status,
      metrics: parseMetrics(row.metrics, locale),
      whyIBuiltIt:
        locale === 'tr'
          ? row.whyIBuiltItTr?.trim() || null
          : row.whyIBuiltItEn?.trim() || row.whyIBuiltItTr?.trim() || null,
      stickerEnabled: row.stickerEnabled,
      stickerText: row.stickerText?.trim() || null,
      stickerColor: normalizeStickerColor(row.stickerColor),
      featured: row.featured,
      sortOrder: row.sortOrder,
      architectureGraph: parseArchitectureGraph(
        row.architectureGraph,
        getArchitectureGraph(row.slug)
      ),
      playgroundPreset: parsePlaygroundPreset(
        row.playgroundPreset,
        getProjectPlaygroundPreset(row.slug)
      ),
      adrs: getProjectAdrs(row.slug, locale),
      gallery: getProjectGallery(row.slug, locale),
      relatedPostSlugs: getProjectRelatedPostSlugs(row.slug),
      relatedChangelogVersions: getProjectRelatedChangelogVersions(row.slug),
    };
  }

  async getPosts(
    locale: Locale,
    options?: PostQueryOptions
  ): Promise<LocalizedPost[]> {
    const rows = await this.prisma.post.findMany({
      where: {
        published: true,
        ...(options?.type ? { type: options.type } : {}),
        ...(options?.tag ? { tags: { has: options.tag } } : {}),
        ...(options?.featuredOnly ? { featured: true } : {}),
      },
      orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
      take: normalizeLimit(options?.limit),
      select: {
        id: true,
        slug: true,
        titleTr: true,
        titleEn: true,
        excerptTr: true,
        excerptEn: true,
        contentTr: true,
        contentEn: true,
        type: true,
        tags: true,
        readingTimeMin: true,
        sourceName: true,
        sourceUrl: true,
        playgroundPreset: true,
        featured: true,
        publishedAt: true,
        createdAt: true,
      },
    });

    return rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      title: locale === 'tr' ? row.titleTr : row.titleEn,
      excerpt: locale === 'tr' ? row.excerptTr : row.excerptEn,
      content: locale === 'tr' ? row.contentTr : row.contentEn,
      type: row.type,
      tags: row.tags,
      readingTimeMin: row.readingTimeMin,
      sourceName: row.sourceName,
      sourceUrl: safeExternalUrl(row.sourceUrl),
      featured: row.featured,
      publishedAt: (row.publishedAt ?? row.createdAt).toISOString(),
      playgroundPreset: parsePlaygroundPreset(
        row.playgroundPreset,
        getPostPlaygroundPreset(row.slug)
      ),
      relatedProjectSlugs: getPostRelatedProjectSlugs(row.slug),
    }));
  }

  async getPostBySlug(
    locale: Locale,
    slug: string
  ): Promise<LocalizedPost | null> {
    const row = await this.prisma.post.findFirst({
      where: {
        slug,
        published: true,
      },
      select: {
        id: true,
        slug: true,
        titleTr: true,
        titleEn: true,
        excerptTr: true,
        excerptEn: true,
        contentTr: true,
        contentEn: true,
        type: true,
        tags: true,
        readingTimeMin: true,
        sourceName: true,
        sourceUrl: true,
        playgroundPreset: true,
        featured: true,
        publishedAt: true,
        createdAt: true,
      },
    });

    if (!row) {
      return null;
    }

    return {
      id: row.id,
      slug: row.slug,
      title: locale === 'tr' ? row.titleTr : row.titleEn,
      excerpt: locale === 'tr' ? row.excerptTr : row.excerptEn,
      content: locale === 'tr' ? row.contentTr : row.contentEn,
      type: row.type,
      tags: row.tags,
      readingTimeMin: row.readingTimeMin,
      sourceName: row.sourceName,
      sourceUrl: safeExternalUrl(row.sourceUrl),
      featured: row.featured,
      publishedAt: (row.publishedAt ?? row.createdAt).toISOString(),
      playgroundPreset: parsePlaygroundPreset(
        row.playgroundPreset,
        getPostPlaygroundPreset(row.slug)
      ),
      relatedProjectSlugs: getPostRelatedProjectSlugs(row.slug),
    };
  }

  async getChangelogs(
    locale: Locale,
    options?: ChangelogQueryOptions
  ): Promise<LocalizedChangelog[]> {
    const rows = await this.prisma.changelog.findMany({
      where: {
        published: true,
        ...(options?.type ? { type: options.type } : {}),
      },
      orderBy: { releasedAt: 'desc' },
      take: normalizeLimit(options?.limit),
      select: {
        id: true,
        version: true,
        titleTr: true,
        titleEn: true,
        summaryTr: true,
        summaryEn: true,
        detailsTr: true,
        detailsEn: true,
        type: true,
        tags: true,
        releasedAt: true,
      },
    });

    return rows.map((row) => ({
      id: row.id,
      version: row.version,
      title: locale === 'tr' ? row.titleTr : row.titleEn,
      summary: locale === 'tr' ? row.summaryTr : row.summaryEn,
      details: locale === 'tr' ? row.detailsTr : row.detailsEn,
      type: row.type,
      tags: row.tags,
      releasedAt: row.releasedAt.toISOString(),
    }));
  }

  async getSiteNow(): Promise<SiteNowData | null> {
    const row = await this.prisma.siteNow.findUnique({
      where: { slug: 'default' },
    });
    if (!row) {
      return null;
    }
    return {
      slug: row.slug,
      activeProject: {
        tr: row.activeProjectTr,
        en: row.activeProjectEn,
        slug: row.activeProjectSlug,
        descTr: row.activeProjectDescTr,
        descEn: row.activeProjectDescEn,
        progress: row.progress,
      },
      reading: {
        title: row.readingTitle,
        author: row.readingAuthor,
        url: safeExternalUrl(row.readingUrl),
      },
      movie: {
        title: row.movieTitle,
        directorYear: row.movieDirectorYear,
      },
      language: {
        name: row.languageName,
        note: row.languageNote,
      },
      learning: {
        tech: row.learningTech,
        noteTr: row.learningNoteTr,
        noteEn: row.learningNoteEn,
      },
      statusNote: {
        tr: row.statusNoteTr,
        en: row.statusNoteEn,
      },
      statusMode: parseStatusMode(row.statusMode),
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  async getSiteConfig(): Promise<SiteConfigData> {
    const row = await this.prisma.siteConfig.findUnique({
      where: { slug: 'default' },
    });
    if (!row) {
      return DEFAULT_SITE_CONFIG;
    }
    return {
      slug: row.slug,
      copyOverrides: sanitizeCopyOverrides(row.copyOverrides),
      showNowWidget: row.showNowWidget,
      compactNow: {
        locationTr: row.nowLocationTr,
        locationEn: row.nowLocationEn || row.nowLocationTr,
        focusTr: row.nowFocusTr,
        focusEn: row.nowFocusEn || row.nowFocusTr,
        energyTr: row.nowEnergyTr,
        energyEn: row.nowEnergyEn || row.nowEnergyTr,
        gameTr: row.nowGameTr,
        gameEn: row.nowGameEn || row.nowGameTr,
      },
      avatar: {
        path: safeAvatarPath(row.avatarPath),
        tooltipTr: row.avatarTooltipTr,
        tooltipEn: row.avatarTooltipEn || row.avatarTooltipTr,
      },
      terminalCommands: sanitizeTerminalCommands(row.terminalCommands),
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  async getQuotes(locale: Locale): Promise<LocalizedQuote[]> {
    const rows = await this.prisma.siteQuote.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
    return rows.map((row) => ({
      id: row.id,
      text: locale === 'tr' ? row.textTr : row.textEn.trim() || row.textTr,
      author: row.author?.trim() || null,
      sortOrder: row.sortOrder,
    }));
  }

  async getSideQuests(locale: Locale): Promise<LocalizedSideQuest[]> {
    const rows = await this.prisma.sideQuest.findMany({
      where: { published: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    });
    return rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      title: locale === 'tr' ? row.titleTr : row.titleEn.trim() || row.titleTr,
      summary:
        locale === 'tr' ? row.summaryTr : row.summaryEn.trim() || row.summaryTr,
      kind: normalizeSideQuestKind(row.kind),
      badge: row.badge?.trim() || null,
      techStack: row.techStack,
      linkUrl: safeExternalUrl(row.linkUrl),
      sortOrder: row.sortOrder,
    }));
  }

  async createContactMessage(
    input: ContactMessageInput
  ): Promise<{ id: string }> {
    const created = await this.prisma.contactMessage.create({
      data: {
        name: input.name,
        email: input.email,
        subject: input.subject,
        message: input.message,
        kvkkNoticeAck: input.kvkkNoticeAck,
        kvkkAckAt: input.kvkkAckAt,
        policyVersion: input.policyVersion,
        crossBorderConsent: input.crossBorderConsent,
        crossBorderConsentAt: input.crossBorderConsentAt,
        expiresAt: input.expiresAt,
      },
      select: {
        id: true,
      },
    });

    return created;
  }
}
