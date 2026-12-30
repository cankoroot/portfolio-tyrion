import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import { PrismaClient } from '../src/generated/prisma/client';
import {
  getArchitectureGraph,
  getPostPlaygroundPreset,
  getProjectPlaygroundPreset,
} from '../src/lib/architecture-graphs';
import {
  DEFAULT_SIDE_QUESTS,
  DEFAULT_SITE_CONFIG,
  DEFAULT_SITE_QUOTES,
} from '../src/lib/default-site-config';
import {
  MOCK_CHANGELOGS,
  MOCK_POSTS,
  MOCK_PROJECTS,
} from '../src/lib/mock-data';

for (const envFile of ['.env.local', '.env']) {
  if (existsSync(envFile)) {
    process.loadEnvFile(envFile);
  }
}

const POSTGRES_URL_PATTERN = /^postgres(?:ql)?:\/\//i;

function resolveSeedDatabaseUrl(): string {
  const candidates = [
    process.env.POSTGRES_PRISMA_URL,
    process.env.POSTGRES_URL_NON_POOLING,
    process.env.DIRECT_URL,
    process.env.DATABASE_URL,
  ];
  for (const raw of candidates) {
    const url = raw?.trim();
    if (
      url &&
      POSTGRES_URL_PATTERN.test(url) &&
      !url.includes('placeholder:placeholder@localhost')
    ) {
      return url;
    }
  }
  throw new Error('Valid PostgreSQL connection URL is not configured for seed.');
}

interface NowJsonShape {
  activeProject: {
    name: string;
    slug: string;
    progress: number;
    description: { tr: string; en: string };
  };
  reading: {
    title: string;
    author: string;
    url?: string;
  };
  movie?: {
    title: string;
    directorYear: string;
  };
  language?: {
    name: string;
    note: string;
  };
  learning: {
    topic: string;
    note: { tr: string; en: string };
  };
  statusNote: { tr: string; en: string };
  statusMode: string;
}

async function main() {
  const connectionString = resolveSeedDatabaseUrl();
  const pool = new pg.Pool({ connectionString, max: 3 });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    for (const project of MOCK_PROJECTS) {
      const archGraph = getArchitectureGraph(project.slug) ?? null;
      const preset = getProjectPlaygroundPreset(project.slug) ?? null;

      await prisma.project.upsert({
        where: { slug: project.slug },
        update: {
          titleTr: project.titleTr,
          titleEn: project.titleEn,
          taglineTr: project.taglineTr,
          taglineEn: project.taglineEn,
          summaryTr: project.summaryTr,
          summaryEn: project.summaryEn,
          architectureTr: project.architectureTr,
          architectureEn: project.architectureEn,
          highlightsTr: project.highlightsTr,
          highlightsEn: project.highlightsEn,
          category: project.category,
          techStack: project.techStack,
          coverImage: project.coverImage,
          liveUrl: project.liveUrl,
          githubUrl: project.githubUrl,
          year: project.year,
          status: project.status,
          metrics: JSON.parse(JSON.stringify(project.metrics)),
          architectureGraph: archGraph
            ? JSON.parse(JSON.stringify(archGraph))
            : null,
          playgroundPreset: preset,
          whyIBuiltItTr: project.whyIBuiltItTr ?? null,
          whyIBuiltItEn: project.whyIBuiltItEn ?? null,
          stickerEnabled: Boolean(project.stickerEnabled),
          stickerText: project.stickerText ?? null,
          stickerColor: project.stickerColor ?? 'amber',
          featured: project.featured,
          published: project.published,
          sortOrder: project.sortOrder,
        },
        create: {
          id: project.id,
          slug: project.slug,
          titleTr: project.titleTr,
          titleEn: project.titleEn,
          taglineTr: project.taglineTr,
          taglineEn: project.taglineEn,
          summaryTr: project.summaryTr,
          summaryEn: project.summaryEn,
          architectureTr: project.architectureTr,
          architectureEn: project.architectureEn,
          highlightsTr: project.highlightsTr,
          highlightsEn: project.highlightsEn,
          category: project.category,
          techStack: project.techStack,
          coverImage: project.coverImage,
          liveUrl: project.liveUrl,
          githubUrl: project.githubUrl,
          year: project.year,
          status: project.status,
          metrics: JSON.parse(JSON.stringify(project.metrics)),
          architectureGraph: archGraph
            ? JSON.parse(JSON.stringify(archGraph))
            : null,
          playgroundPreset: preset,
          whyIBuiltItTr: project.whyIBuiltItTr ?? null,
          whyIBuiltItEn: project.whyIBuiltItEn ?? null,
          stickerEnabled: Boolean(project.stickerEnabled),
          stickerText: project.stickerText ?? null,
          stickerColor: project.stickerColor ?? 'amber',
          featured: project.featured,
          published: project.published,
          sortOrder: project.sortOrder,
        },
      });
    }

    for (const post of MOCK_POSTS) {
      const preset = getPostPlaygroundPreset(post.slug) ?? null;

      await prisma.post.upsert({
        where: { slug: post.slug },
        update: {
          titleTr: post.titleTr,
          titleEn: post.titleEn,
          excerptTr: post.excerptTr,
          excerptEn: post.excerptEn,
          contentTr: post.contentTr,
          contentEn: post.contentEn,
          type: post.type,
          tags: post.tags,
          readingTimeMin: post.readingTimeMin,
          sourceName: post.sourceName,
          sourceUrl: post.sourceUrl,
          playgroundPreset: preset,
          featured: post.featured,
          published: post.published,
          publishedAt: new Date(post.publishedAt),
        },
        create: {
          id: post.id,
          slug: post.slug,
          titleTr: post.titleTr,
          titleEn: post.titleEn,
          excerptTr: post.excerptTr,
          excerptEn: post.excerptEn,
          contentTr: post.contentTr,
          contentEn: post.contentEn,
          type: post.type,
          tags: post.tags,
          readingTimeMin: post.readingTimeMin,
          sourceName: post.sourceName,
          sourceUrl: post.sourceUrl,
          playgroundPreset: preset,
          featured: post.featured,
          published: post.published,
          publishedAt: new Date(post.publishedAt),
        },
      });
    }

    for (const entry of MOCK_CHANGELOGS) {
      await prisma.changelog.upsert({
        where: { id: entry.id },
        update: {
          version: entry.version,
          titleTr: entry.titleTr,
          titleEn: entry.titleEn,
          summaryTr: entry.summaryTr,
          summaryEn: entry.summaryEn,
          detailsTr: entry.detailsTr,
          detailsEn: entry.detailsEn,
          type: entry.type,
          tags: entry.tags,
          published: entry.published,
          releasedAt: new Date(entry.releasedAt),
        },
        create: {
          id: entry.id,
          version: entry.version,
          titleTr: entry.titleTr,
          titleEn: entry.titleEn,
          summaryTr: entry.summaryTr,
          summaryEn: entry.summaryEn,
          detailsTr: entry.detailsTr,
          detailsEn: entry.detailsEn,
          type: entry.type,
          tags: entry.tags,
          published: entry.published,
          releasedAt: new Date(entry.releasedAt),
        },
      });
    }

    const nowPath = path.resolve(process.cwd(), 'src', 'data', 'now.json');
    const nowJson = JSON.parse(readFileSync(nowPath, 'utf8')) as NowJsonShape;
    const progress = Math.max(0, Math.min(100, Math.round(nowJson.activeProject.progress)));

    await prisma.siteNow.upsert({
      where: { slug: 'default' },
      update: {
        activeProjectTr: nowJson.activeProject.name,
        activeProjectEn: nowJson.activeProject.name,
        activeProjectSlug: nowJson.activeProject.slug,
        activeProjectDescTr: nowJson.activeProject.description.tr,
        activeProjectDescEn: nowJson.activeProject.description.en,
        progress,
        readingTitle: nowJson.reading.title,
        readingAuthor: nowJson.reading.author,
        readingUrl: nowJson.reading.url ?? null,
        movieTitle: nowJson.movie?.title ?? '',
        movieDirectorYear: nowJson.movie?.directorYear ?? '',
        languageName: nowJson.language?.name ?? '',
        languageNote: nowJson.language?.note ?? '',
        learningTech: nowJson.learning.topic,
        learningNoteTr: nowJson.learning.note.tr,
        learningNoteEn: nowJson.learning.note.en,
        statusNoteTr: nowJson.statusNote.tr,
        statusNoteEn: nowJson.statusNote.en,
        statusMode: nowJson.statusMode,
      },
      create: {
        slug: 'default',
        activeProjectTr: nowJson.activeProject.name,
        activeProjectEn: nowJson.activeProject.name,
        activeProjectSlug: nowJson.activeProject.slug,
        activeProjectDescTr: nowJson.activeProject.description.tr,
        activeProjectDescEn: nowJson.activeProject.description.en,
        progress,
        readingTitle: nowJson.reading.title,
        readingAuthor: nowJson.reading.author,
        readingUrl: nowJson.reading.url ?? null,
        movieTitle: nowJson.movie?.title ?? '',
        movieDirectorYear: nowJson.movie?.directorYear ?? '',
        languageName: nowJson.language?.name ?? '',
        languageNote: nowJson.language?.note ?? '',
        learningTech: nowJson.learning.topic,
        learningNoteTr: nowJson.learning.note.tr,
        learningNoteEn: nowJson.learning.note.en,
        statusNoteTr: nowJson.statusNote.tr,
        statusNoteEn: nowJson.statusNote.en,
        statusMode: nowJson.statusMode,
      },
    });

    // Do not overwrite user-customized SiteConfig on repeated seed runs.
    await prisma.siteConfig.upsert({
      where: { slug: 'default' },
      update: {},
      create: {
        slug: 'default',
        copyOverrides: {},
        showNowWidget: DEFAULT_SITE_CONFIG.showNowWidget,
        nowLocationTr: DEFAULT_SITE_CONFIG.compactNow.locationTr,
        nowLocationEn: DEFAULT_SITE_CONFIG.compactNow.locationEn,
        nowFocusTr: DEFAULT_SITE_CONFIG.compactNow.focusTr,
        nowFocusEn: DEFAULT_SITE_CONFIG.compactNow.focusEn,
        nowEnergyTr: DEFAULT_SITE_CONFIG.compactNow.energyTr,
        nowEnergyEn: DEFAULT_SITE_CONFIG.compactNow.energyEn,
        nowGameTr: DEFAULT_SITE_CONFIG.compactNow.gameTr,
        nowGameEn: DEFAULT_SITE_CONFIG.compactNow.gameEn,
        avatarPath: DEFAULT_SITE_CONFIG.avatar.path,
        avatarTooltipTr: DEFAULT_SITE_CONFIG.avatar.tooltipTr,
        avatarTooltipEn: DEFAULT_SITE_CONFIG.avatar.tooltipEn,
        terminalCommands: JSON.parse(
          JSON.stringify(DEFAULT_SITE_CONFIG.terminalCommands)
        ),
      },
    });

    const existingQuotes = await prisma.siteQuote.count();
    if (existingQuotes === 0) {
      for (const quote of DEFAULT_SITE_QUOTES) {
        await prisma.siteQuote.create({
          data: {
            id: quote.id,
            textTr: quote.textTr,
            textEn: quote.textEn,
            author: quote.author,
            active: quote.active,
            sortOrder: quote.sortOrder,
          },
        });
      }
    }

    for (const quest of DEFAULT_SIDE_QUESTS) {
      await prisma.sideQuest.upsert({
        where: { slug: quest.slug },
        update: {},
        create: {
          id: quest.id,
          slug: quest.slug,
          titleTr: quest.titleTr,
          titleEn: quest.titleEn,
          summaryTr: quest.summaryTr,
          summaryEn: quest.summaryEn,
          kind: quest.kind,
          badge: quest.badge,
          techStack: quest.techStack,
          linkUrl: quest.linkUrl,
          published: quest.published,
          sortOrder: quest.sortOrder,
        },
      });
    }

    const [projectCount, postCount, changelogCount, siteNowCount, quoteCount, sideQuestCount] =
      await Promise.all([
        prisma.project.count(),
        prisma.post.count(),
        prisma.changelog.count(),
        prisma.siteNow.count(),
        prisma.siteQuote.count(),
        prisma.sideQuest.count(),
      ]);

    console.log(
      `SEED_OK projects=${projectCount} posts=${postCount} changelogs=${changelogCount} siteNow=${siteNowCount} quotes=${quoteCount} sideQuests=${sideQuestCount}`
    );
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main().catch((err) => {
  console.error('SEED_FAILED', err instanceof Error ? err.message : 'Unknown error');
  process.exit(1);
});
