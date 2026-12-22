import 'server-only';
import type { PrismaClient } from '@/generated/prisma/client';
import { getPrismaClient, hasDatabaseUrl } from '@/lib/db';
import { MOCK_POSTS, MOCK_PROJECTS } from '@/lib/mock-data';
import type { GeoInfo } from '@/lib/analytics/geo';
import { getUtcDateKey } from '@/lib/analytics/visitor-hash';
import type {
  AnalyticsContentDetailDTO,
  AnalyticsContentItemDTO,
  AnalyticsDailyPoint,
  AnalyticsDeviceBreakdown,
  AnalyticsEntityType,
  AnalyticsMilestones,
  AnalyticsMode,
  AnalyticsOverviewDTO,
  AnalyticsPageStatDTO,
  AnalyticsProvinceStat,
  AnalyticsRange,
  AnalyticsReferrerStat,
  DeviceClass,
} from '@/types/analytics';

export interface RecordPageviewParams {
  dateUtc: string;
  entityType: AnalyticsEntityType;
  entitySlug: string;
  locale: 'tr' | 'en';
  dailyHash: string;
  deviceClass: DeviceClass;
  geo: GeoInfo;
  referrerDomain: string;
}

export interface RecordEngagementParams {
  dateUtc: string;
  entityType: AnalyticsEntityType;
  entitySlug: string;
  locale: 'tr' | 'en';
  durationSec?: number;
  milestones?: AnalyticsMilestones;
}

export interface AnalyticsRepository {
  recordPageview(params: RecordPageviewParams): Promise<void>;
  recordEngagement(params: RecordEngagementParams): Promise<void>;
  getOverview(range: AnalyticsRange): Promise<AnalyticsOverviewDTO>;
  getContentDetail(
    entityType: AnalyticsEntityType,
    slug: string,
    range: AnalyticsRange
  ): Promise<AnalyticsContentDetailDTO>;
}

function getMinDateForRange(range: AnalyticsRange): string | null {
  if (range === 'all') return null;
  const now = new Date();
  const days = range === '24h' ? 0 : range === '7d' ? 6 : 29;
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - days));
  return getUtcDateKey(start);
}

function computeAvgReadDepthPct(
  views: number,
  d25: number,
  d50: number,
  d75: number,
  d100: number
): number {
  if (views <= 0) return 0;
  const pct = ((d25 + d50 + d75 + d100) / (4 * views)) * 100;
  return Math.max(0, Math.min(100, Math.round(pct)));
}

function computeAvgDuration(totalSec: number, samples: number): number {
  if (samples <= 0) return 0;
  return Math.max(0, Math.round(totalSec / samples));
}

function buildProvinceStats(
  rows: Array<{
    countryCode: string;
    region: string;
    city: string;
    views: number;
    uniqueVisitors: number;
  }>
): AnalyticsProvinceStat[] {
  const agg = new Map<
    string,
    { countryCode: string; region: string; city: string; views: number; uniqueVisitors: number }
  >();
  let totalViews = 0;

  for (const row of rows) {
    totalViews += row.views;
    const key = `${row.countryCode}|${row.region}|${row.city}`;
    const existing = agg.get(key);
    if (existing) {
      existing.views += row.views;
      existing.uniqueVisitors += row.uniqueVisitors;
    } else {
      agg.set(key, { ...row });
    }
  }

  return Array.from(agg.values())
    .sort((a, b) => b.views - a.views)
    .map((item) => ({
      ...item,
      sharePct: totalViews > 0 ? Math.round((item.views / totalViews) * 1000) / 10 : 0,
    }));
}

function buildReferrerStats(
  rows: Array<{ referrerDomain: string; views: number }>
): AnalyticsReferrerStat[] {
  const agg = new Map<string, number>();
  for (const row of rows) {
    agg.set(row.referrerDomain, (agg.get(row.referrerDomain) ?? 0) + row.views);
  }
  return Array.from(agg.entries())
    .map(([domain, views]) => ({ domain, views }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 12);
}

function buildDailySeries(
  rows: Array<{ dateUtc: string; views: number; uniqueVisitors: number }>
): AnalyticsDailyPoint[] {
  const agg = new Map<string, { views: number; uniqueVisitors: number }>();
  for (const row of rows) {
    const existing = agg.get(row.dateUtc);
    if (existing) {
      existing.views += row.views;
      existing.uniqueVisitors += row.uniqueVisitors;
    } else {
      agg.set(row.dateUtc, { views: row.views, uniqueVisitors: row.uniqueVisitors });
    }
  }
  return Array.from(agg.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([dateUtc, val]) => ({
      dateUtc,
      views: val.views,
      uniqueVisitors: val.uniqueVisitors,
    }));
}

const globalForPrune = globalThis as unknown as {
  __cankorootAnalyticsLastPruneUtc?: string;
};

class PrismaAnalyticsRepository implements AnalyticsRepository {
  constructor(private readonly prisma: PrismaClient) {}

  private async pruneOldVisitorHashesIfNeeded(dateUtc: string): Promise<void> {
    if (globalForPrune.__cankorootAnalyticsLastPruneUtc === dateUtc) {
      return;
    }
    // Keep only today and yesterday UTC (strictly <= 48h retention window).
    const cutoffDate = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const cutoffKey = getUtcDateKey(cutoffDate);
    try {
      await this.prisma.analyticsDailyVisitor.deleteMany({
        where: { dateUtc: { lt: cutoffKey } },
      });
      globalForPrune.__cankorootAnalyticsLastPruneUtc = dateUtc;
    } catch {
      // Non-blocking maintenance — retry on a subsequent request.
    }
  }

  async recordPageview(params: RecordPageviewParams): Promise<void> {
    const inserted = await this.prisma.analyticsDailyVisitor.createMany({
      data: [
        {
          dateUtc: params.dateUtc,
          entityType: params.entityType,
          entitySlug: params.entitySlug,
          dailyHash: params.dailyHash,
        },
      ],
      skipDuplicates: true,
    });
    const isUnique = inserted.count > 0 ? 1 : 0;

    const desktopInc = params.deviceClass === 'DESKTOP' ? 1 : 0;
    const mobileInc = params.deviceClass === 'MOBILE' ? 1 : 0;
    const tabletInc = params.deviceClass === 'TABLET' ? 1 : 0;

    await Promise.all([
      this.prisma.analyticsDailyStat.upsert({
        where: {
          dateUtc_entityType_entitySlug_locale: {
            dateUtc: params.dateUtc,
            entityType: params.entityType,
            entitySlug: params.entitySlug,
            locale: params.locale,
          },
        },
        create: {
          dateUtc: params.dateUtc,
          entityType: params.entityType,
          entitySlug: params.entitySlug,
          locale: params.locale,
          views: 1,
          uniqueVisitors: isUnique,
          desktopCount: desktopInc,
          mobileCount: mobileInc,
          tabletCount: tabletInc,
        },
        update: {
          views: { increment: 1 },
          uniqueVisitors: { increment: isUnique },
          desktopCount: { increment: desktopInc },
          mobileCount: { increment: mobileInc },
          tabletCount: { increment: tabletInc },
        },
      }),
      this.prisma.analyticsDailyGeo.upsert({
        where: {
          dateUtc_entityType_entitySlug_countryCode_region_city: {
            dateUtc: params.dateUtc,
            entityType: params.entityType,
            entitySlug: params.entitySlug,
            countryCode: params.geo.countryCode,
            region: params.geo.region,
            city: params.geo.city,
          },
        },
        create: {
          dateUtc: params.dateUtc,
          entityType: params.entityType,
          entitySlug: params.entitySlug,
          countryCode: params.geo.countryCode,
          region: params.geo.region,
          city: params.geo.city,
          views: 1,
          uniqueVisitors: isUnique,
        },
        update: {
          views: { increment: 1 },
          uniqueVisitors: { increment: isUnique },
        },
      }),
      this.prisma.analyticsDailyReferrer.upsert({
        where: {
          dateUtc_entityType_entitySlug_referrerDomain: {
            dateUtc: params.dateUtc,
            entityType: params.entityType,
            entitySlug: params.entitySlug,
            referrerDomain: params.referrerDomain,
          },
        },
        create: {
          dateUtc: params.dateUtc,
          entityType: params.entityType,
          entitySlug: params.entitySlug,
          referrerDomain: params.referrerDomain,
          views: 1,
        },
        update: {
          views: { increment: 1 },
        },
      }),
      this.pruneOldVisitorHashesIfNeeded(params.dateUtc),
    ]);
  }

  async recordEngagement(params: RecordEngagementParams): Promise<void> {
    const duration =
      typeof params.durationSec === 'number'
        ? Math.max(0, Math.min(1800, Math.round(params.durationSec)))
        : 0;
    const hasDuration = duration > 0 ? 1 : 0;
    const d25 = params.milestones?.d25 ? 1 : 0;
    const d50 = params.milestones?.d50 ? 1 : 0;
    const d75 = params.milestones?.d75 ? 1 : 0;
    const d100 = params.milestones?.d100 ? 1 : 0;

    if (!hasDuration && !d25 && !d50 && !d75 && !d100) {
      return;
    }

    await this.prisma.analyticsDailyStat.upsert({
      where: {
        dateUtc_entityType_entitySlug_locale: {
          dateUtc: params.dateUtc,
          entityType: params.entityType,
          entitySlug: params.entitySlug,
          locale: params.locale,
        },
      },
      create: {
        dateUtc: params.dateUtc,
        entityType: params.entityType,
        entitySlug: params.entitySlug,
        locale: params.locale,
        views: 0,
        uniqueVisitors: 0,
        depth25Count: d25,
        depth50Count: d50,
        depth75Count: d75,
        depth100Count: d100,
        totalDurationSec: duration,
        durationSamples: hasDuration,
      },
      update: {
        depth25Count: { increment: d25 },
        depth50Count: { increment: d50 },
        depth75Count: { increment: d75 },
        depth100Count: { increment: d100 },
        totalDurationSec: { increment: duration },
        durationSamples: { increment: hasDuration },
      },
    });
  }

  private async getContentCatalog() {
    const [dbPosts, dbProjects] = await Promise.all([
      this.prisma.post.findMany({
        where: { published: true },
        select: {
          slug: true,
          titleTr: true,
          titleEn: true,
          type: true,
          publishedAt: true,
        },
      }),
      this.prisma.project.findMany({
        where: { published: true },
        select: {
          slug: true,
          titleTr: true,
          titleEn: true,
        },
      }),
    ]);

    const posts =
      dbPosts.length > 0
        ? dbPosts.map((p) => ({
            slug: p.slug,
            titleTr: p.titleTr,
            titleEn: p.titleEn,
            postType: p.type,
            publishedAt: p.publishedAt ? p.publishedAt.toISOString() : null,
          }))
        : MOCK_POSTS.map((p) => ({
            slug: p.slug,
            titleTr: p.titleTr,
            titleEn: p.titleEn,
            postType: p.type,
            publishedAt: p.publishedAt,
          }));

    const projects =
      dbProjects.length > 0
        ? dbProjects
        : MOCK_PROJECTS.map((p) => ({
            slug: p.slug,
            titleTr: p.titleTr,
            titleEn: p.titleEn,
          }));

    return { posts, projects };
  }

  async getOverview(range: AnalyticsRange): Promise<AnalyticsOverviewDTO> {
    const minDate = getMinDateForRange(range);
    const whereDate = minDate ? { dateUtc: { gte: minDate } } : undefined;

    const [stats, geos, referrers, catalog] = await Promise.all([
      this.prisma.analyticsDailyStat.findMany({ where: whereDate }),
      this.prisma.analyticsDailyGeo.findMany({ where: whereDate }),
      this.prisma.analyticsDailyReferrer.findMany({ where: whereDate }),
      this.getContentCatalog(),
    ]);

    let totalViews = 0;
    let uniqueVisitors = 0;
    let d25 = 0;
    let d50 = 0;
    let d75 = 0;
    let d100 = 0;
    let totalDur = 0;
    let durSamples = 0;
    const devices: AnalyticsDeviceBreakdown = { desktop: 0, mobile: 0, tablet: 0 };

    const slugAgg = new Map<
      string,
      {
        entityType: AnalyticsEntityType;
        entitySlug: string;
        views: number;
        uniqueVisitors: number;
        d25: number;
        d50: number;
        d75: number;
        d100: number;
        totalDur: number;
        durSamples: number;
      }
    >();

    for (const row of stats) {
      totalViews += row.views;
      uniqueVisitors += row.uniqueVisitors;
      d25 += row.depth25Count;
      d50 += row.depth50Count;
      d75 += row.depth75Count;
      d100 += row.depth100Count;
      totalDur += row.totalDurationSec;
      durSamples += row.durationSamples;
      devices.desktop += row.desktopCount;
      devices.mobile += row.mobileCount;
      devices.tablet += row.tabletCount;

      const key = `${row.entityType}:${row.entitySlug}`;
      const existing = slugAgg.get(key);
      if (existing) {
        existing.views += row.views;
        existing.uniqueVisitors += row.uniqueVisitors;
        existing.d25 += row.depth25Count;
        existing.d50 += row.depth50Count;
        existing.d75 += row.depth75Count;
        existing.d100 += row.depth100Count;
        existing.totalDur += row.totalDurationSec;
        existing.durSamples += row.durationSamples;
      } else {
        slugAgg.set(key, {
          entityType: row.entityType,
          entitySlug: row.entitySlug,
          views: row.views,
          uniqueVisitors: row.uniqueVisitors,
          d25: row.depth25Count,
          d50: row.depth50Count,
          d75: row.depth75Count,
          d100: row.depth100Count,
          totalDur: row.totalDurationSec,
          durSamples: row.durationSamples,
        });
      }
    }

    const topCityBySlug = new Map<string, { city: string; views: number }>();
    for (const g of geos) {
      const key = `${g.entityType}:${g.entitySlug}`;
      const current = topCityBySlug.get(key);
      if (!current || g.views > current.views) {
        topCityBySlug.set(key, { city: g.city, views: g.views });
      }
    }

    const provinces = buildProvinceStats(geos);
    const activeProvinces = new Set(
      provinces.filter((p) => p.city !== 'Bilinmiyor').map((p) => `${p.countryCode}:${p.city}`)
    ).size;

    const posts: AnalyticsContentItemDTO[] = catalog.posts
      .map((post) => {
        const key = `POST:${post.slug}`;
        const agg = slugAgg.get(key);
        return {
          entityType: 'POST' as const,
          slug: post.slug,
          titleTr: post.titleTr,
          titleEn: post.titleEn,
          postType: post.postType,
          publishedAt: post.publishedAt,
          views: agg?.views ?? 0,
          uniqueVisitors: agg?.uniqueVisitors ?? 0,
          avgReadDepthPct: agg
            ? computeAvgReadDepthPct(agg.views, agg.d25, agg.d50, agg.d75, agg.d100)
            : 0,
          avgDurationSec: agg ? computeAvgDuration(agg.totalDur, agg.durSamples) : 0,
          topCity: topCityBySlug.get(key)?.city ?? null,
        };
      })
      .sort((a, b) => b.views - a.views);

    const projects: AnalyticsContentItemDTO[] = catalog.projects
      .map((proj) => {
        const key = `PROJECT:${proj.slug}`;
        const agg = slugAgg.get(key);
        return {
          entityType: 'PROJECT' as const,
          slug: proj.slug,
          titleTr: proj.titleTr,
          titleEn: proj.titleEn,
          views: agg?.views ?? 0,
          uniqueVisitors: agg?.uniqueVisitors ?? 0,
          avgReadDepthPct: agg
            ? computeAvgReadDepthPct(agg.views, agg.d25, agg.d50, agg.d75, agg.d100)
            : 0,
          avgDurationSec: agg ? computeAvgDuration(agg.totalDur, agg.durSamples) : 0,
          topCity: topCityBySlug.get(key)?.city ?? null,
        };
      })
      .sort((a, b) => b.views - a.views);

    const pages: AnalyticsPageStatDTO[] = Array.from(slugAgg.values())
      .filter((item) => item.entityType === 'PAGE')
      .map((item) => ({
        entityType: item.entityType,
        entitySlug: item.entitySlug,
        views: item.views,
        uniqueVisitors: item.uniqueVisitors,
      }))
      .sort((a, b) => b.views - a.views);

    return {
      mode: 'supabase',
      range,
      kpis: {
        totalViews,
        uniqueVisitors,
        activeProvinces,
        avgReadDepthPct: computeAvgReadDepthPct(totalViews, d25, d50, d75, d100),
        avgDurationSec: computeAvgDuration(totalDur, durSamples),
      },
      dailySeries: buildDailySeries(stats),
      provinces,
      devices,
      referrers: buildReferrerStats(referrers),
      posts,
      projects,
      pages,
    };
  }

  async getContentDetail(
    entityType: AnalyticsEntityType,
    slug: string,
    range: AnalyticsRange
  ): Promise<AnalyticsContentDetailDTO> {
    const minDate = getMinDateForRange(range);
    const whereClause = {
      entityType,
      entitySlug: slug,
      ...(minDate ? { dateUtc: { gte: minDate } } : {}),
    };

    const [stats, geos, referrers, catalog] = await Promise.all([
      this.prisma.analyticsDailyStat.findMany({ where: whereClause }),
      this.prisma.analyticsDailyGeo.findMany({ where: whereClause }),
      this.prisma.analyticsDailyReferrer.findMany({ where: whereClause }),
      this.getContentCatalog(),
    ]);

    const postMeta =
      entityType === 'POST'
        ? catalog.posts.find((p) => p.slug === slug)
        : undefined;
    const projMeta =
      entityType === 'PROJECT'
        ? catalog.projects.find((p) => p.slug === slug)
        : undefined;

    let views = 0;
    let uniqueVisitors = 0;
    let d25 = 0;
    let d50 = 0;
    let d75 = 0;
    let d100 = 0;
    let totalDur = 0;
    let durSamples = 0;
    const devices: AnalyticsDeviceBreakdown = { desktop: 0, mobile: 0, tablet: 0 };

    for (const row of stats) {
      views += row.views;
      uniqueVisitors += row.uniqueVisitors;
      d25 += row.depth25Count;
      d50 += row.depth50Count;
      d75 += row.depth75Count;
      d100 += row.depth100Count;
      totalDur += row.totalDurationSec;
      durSamples += row.durationSamples;
      devices.desktop += row.desktopCount;
      devices.mobile += row.mobileCount;
      devices.tablet += row.tabletCount;
    }

    return {
      mode: 'supabase',
      range,
      entityType,
      slug,
      titleTr: postMeta?.titleTr ?? projMeta?.titleTr ?? slug,
      titleEn: postMeta?.titleEn ?? projMeta?.titleEn ?? slug,
      postType: postMeta?.postType,
      views,
      uniqueVisitors,
      depthFunnel: { d25, d50, d75, d100 },
      avgDurationSec: computeAvgDuration(totalDur, durSamples),
      provinces: buildProvinceStats(geos),
      referrers: buildReferrerStats(referrers),
      devices,
      dailySeries: buildDailySeries(stats),
    };
  }
}

interface DemoStatRow {
  dateUtc: string;
  entityType: AnalyticsEntityType;
  entitySlug: string;
  locale: string;
  views: number;
  uniqueVisitors: number;
  depth25Count: number;
  depth50Count: number;
  depth75Count: number;
  depth100Count: number;
  totalDurationSec: number;
  durationSamples: number;
  desktopCount: number;
  mobileCount: number;
  tabletCount: number;
}

interface DemoGeoRow {
  dateUtc: string;
  entityType: AnalyticsEntityType;
  entitySlug: string;
  countryCode: string;
  region: string;
  city: string;
  views: number;
  uniqueVisitors: number;
}

interface DemoRefRow {
  dateUtc: string;
  entityType: AnalyticsEntityType;
  entitySlug: string;
  referrerDomain: string;
  views: number;
}

interface DemoAnalyticsStore {
  stats: Map<string, DemoStatRow>;
  geos: Map<string, DemoGeoRow>;
  refs: Map<string, DemoRefRow>;
  visitors: Set<string>;
}

const globalForDemoAnalytics = globalThis as unknown as {
  __cankorootDemoAnalyticsStore?: DemoAnalyticsStore;
};

const SEED_GEO_POOL = [
  { countryCode: 'TR', region: '34', city: 'İstanbul', weight: 32 },
  { countryCode: 'TR', region: '06', city: 'Ankara', weight: 16 },
  { countryCode: 'TR', region: '35', city: 'İzmir', weight: 12 },
  { countryCode: 'TR', region: '16', city: 'Bursa', weight: 7 },
  { countryCode: 'TR', region: '07', city: 'Antalya', weight: 6 },
  { countryCode: 'TR', region: '41', city: 'Kocaeli', weight: 5 },
  { countryCode: 'TR', region: '26', city: 'Eskişehir', weight: 4 },
  { countryCode: 'TR', region: '01', city: 'Adana', weight: 3 },
  { countryCode: 'DE', region: 'BE', city: 'Berlin', weight: 6 },
  { countryCode: 'NL', region: 'NH', city: 'Amsterdam', weight: 5 },
  { countryCode: 'US', region: 'CA', city: 'San Francisco', weight: 4 },
];

const SEED_REF_POOL = [
  'direct',
  'github.com',
  'linkedin.com',
  'google.com',
  'x.com',
  'news.ycombinator.com',
];

function createSeededDemoStore(): DemoAnalyticsStore {
  const stats = new Map<string, DemoStatRow>();
  const geos = new Map<string, DemoGeoRow>();
  const refs = new Map<string, DemoRefRow>();
  const visitors = new Set<string>();

  const entities: Array<{ type: AnalyticsEntityType; slug: string; base: number }> = [
    { type: 'PAGE', slug: '/', base: 18 },
    { type: 'PAGE', slug: '/projeler', base: 11 },
    { type: 'PAGE', slug: '/blog', base: 10 },
    { type: 'PAGE', slug: '/gunluk', base: 5 },
    { type: 'PAGE', slug: '/iletisim', base: 8 },
    ...MOCK_POSTS.map((p, idx) => ({
      type: 'POST' as const,
      slug: p.slug,
      base: Math.max(4, 15 - idx * 2),
    })),
    ...MOCK_PROJECTS.map((p, idx) => ({
      type: 'PROJECT' as const,
      slug: p.slug,
      base: Math.max(4, 13 - idx * 2),
    })),
  ];

  let seed = 20261223;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const now = new Date();
  for (let d = 13; d >= 0; d -= 1) {
    const dt = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - d));
    const dateUtc = getUtcDateKey(dt);
    const weekendFactor = dt.getUTCDay() === 0 || dt.getUTCDay() === 6 ? 0.72 : 1.05;

    for (const ent of entities) {
      const views = Math.max(1, Math.round(ent.base * weekendFactor * (0.65 + rand() * 0.9)));
      const uniq = Math.max(1, Math.round(views * (0.68 + rand() * 0.2)));
      const d25 = Math.round(views * 0.86);
      const d50 = Math.round(views * 0.64);
      const d75 = Math.round(views * 0.44);
      const d100 = Math.round(views * 0.26);
      const desktop = Math.round(views * 0.62);
      const mobile = Math.round(views * 0.33);
      const tablet = Math.max(0, views - desktop - mobile);
      const avgSec = ent.type === 'POST' ? 145 + Math.round(rand() * 140) : 55 + Math.round(rand() * 70);

      const statKey = `${dateUtc}|${ent.type}|${ent.slug}|tr`;
      stats.set(statKey, {
        dateUtc,
        entityType: ent.type,
        entitySlug: ent.slug,
        locale: 'tr',
        views,
        uniqueVisitors: uniq,
        depth25Count: d25,
        depth50Count: d50,
        depth75Count: d75,
        depth100Count: d100,
        totalDurationSec: avgSec * views,
        durationSamples: views,
        desktopCount: desktop,
        mobileCount: mobile,
        tabletCount: tablet,
      });

      // Distribute geo views realistically across Turkish provinces & EU/US
      let remaining = views;
      for (let gIdx = 0; gIdx < 3 && remaining > 0; gIdx += 1) {
        const pickRoll = rand() * 100;
        let acc = 0;
        let chosen = SEED_GEO_POOL[0];
        for (const candidate of SEED_GEO_POOL) {
          acc += candidate.weight;
          if (pickRoll <= acc) {
            chosen = candidate;
            break;
          }
        }
        const chunk = gIdx === 2 ? remaining : Math.max(1, Math.round(remaining * (0.4 + rand() * 0.3)));
        remaining = Math.max(0, remaining - chunk);
        const geoKey = `${dateUtc}|${ent.type}|${ent.slug}|${chosen.countryCode}|${chosen.region}|${chosen.city}`;
        const prevGeo = geos.get(geoKey);
        if (prevGeo) {
          prevGeo.views += chunk;
          prevGeo.uniqueVisitors += Math.max(1, Math.round(chunk * 0.75));
        } else {
          geos.set(geoKey, {
            dateUtc,
            entityType: ent.type,
            entitySlug: ent.slug,
            countryCode: chosen.countryCode,
            region: chosen.region,
            city: chosen.city,
            views: chunk,
            uniqueVisitors: Math.max(1, Math.round(chunk * 0.75)),
          });
        }
      }

      const refDomain = SEED_REF_POOL[Math.floor(rand() * SEED_REF_POOL.length)];
      const refKey = `${dateUtc}|${ent.type}|${ent.slug}|${refDomain}`;
      const prevRef = refs.get(refKey);
      if (prevRef) {
        prevRef.views += views;
      } else {
        refs.set(refKey, {
          dateUtc,
          entityType: ent.type,
          entitySlug: ent.slug,
          referrerDomain: refDomain,
          views,
        });
      }
    }
  }

  return { stats, geos, refs, visitors };
}

function getDemoStore(): DemoAnalyticsStore {
  if (!globalForDemoAnalytics.__cankorootDemoAnalyticsStore) {
    globalForDemoAnalytics.__cankorootDemoAnalyticsStore = createSeededDemoStore();
  }
  return globalForDemoAnalytics.__cankorootDemoAnalyticsStore;
}

class DemoMemoryAnalyticsRepository implements AnalyticsRepository {
  async recordPageview(params: RecordPageviewParams): Promise<void> {
    const store = getDemoStore();
    const visitorKey = `${params.dateUtc}|${params.entityType}|${params.entitySlug}|${params.dailyHash}`;
    const isUnique = store.visitors.has(visitorKey) ? 0 : 1;
    store.visitors.add(visitorKey);

    const statKey = `${params.dateUtc}|${params.entityType}|${params.entitySlug}|${params.locale}`;
    const existing = store.stats.get(statKey);
    if (existing) {
      existing.views += 1;
      existing.uniqueVisitors += isUnique;
      if (params.deviceClass === 'DESKTOP') existing.desktopCount += 1;
      else if (params.deviceClass === 'MOBILE') existing.mobileCount += 1;
      else existing.tabletCount += 1;
    } else {
      store.stats.set(statKey, {
        dateUtc: params.dateUtc,
        entityType: params.entityType,
        entitySlug: params.entitySlug,
        locale: params.locale,
        views: 1,
        uniqueVisitors: isUnique,
        depth25Count: 0,
        depth50Count: 0,
        depth75Count: 0,
        depth100Count: 0,
        totalDurationSec: 0,
        durationSamples: 0,
        desktopCount: params.deviceClass === 'DESKTOP' ? 1 : 0,
        mobileCount: params.deviceClass === 'MOBILE' ? 1 : 0,
        tabletCount: params.deviceClass === 'TABLET' ? 1 : 0,
      });
    }

    const geoKey = `${params.dateUtc}|${params.entityType}|${params.entitySlug}|${params.geo.countryCode}|${params.geo.region}|${params.geo.city}`;
    const existingGeo = store.geos.get(geoKey);
    if (existingGeo) {
      existingGeo.views += 1;
      existingGeo.uniqueVisitors += isUnique;
    } else {
      store.geos.set(geoKey, {
        dateUtc: params.dateUtc,
        entityType: params.entityType,
        entitySlug: params.entitySlug,
        countryCode: params.geo.countryCode,
        region: params.geo.region,
        city: params.geo.city,
        views: 1,
        uniqueVisitors: isUnique,
      });
    }

    const refKey = `${params.dateUtc}|${params.entityType}|${params.entitySlug}|${params.referrerDomain}`;
    const existingRef = store.refs.get(refKey);
    if (existingRef) {
      existingRef.views += 1;
    } else {
      store.refs.set(refKey, {
        dateUtc: params.dateUtc,
        entityType: params.entityType,
        entitySlug: params.entitySlug,
        referrerDomain: params.referrerDomain,
        views: 1,
      });
    }
  }

  async recordEngagement(params: RecordEngagementParams): Promise<void> {
    const store = getDemoStore();
    const statKey = `${params.dateUtc}|${params.entityType}|${params.entitySlug}|${params.locale}`;
    const duration =
      typeof params.durationSec === 'number'
        ? Math.max(0, Math.min(1800, Math.round(params.durationSec)))
        : 0;
    const hasDuration = duration > 0 ? 1 : 0;
    const d25 = params.milestones?.d25 ? 1 : 0;
    const d50 = params.milestones?.d50 ? 1 : 0;
    const d75 = params.milestones?.d75 ? 1 : 0;
    const d100 = params.milestones?.d100 ? 1 : 0;

    if (!hasDuration && !d25 && !d50 && !d75 && !d100) return;

    const existing = store.stats.get(statKey);
    if (existing) {
      existing.depth25Count += d25;
      existing.depth50Count += d50;
      existing.depth75Count += d75;
      existing.depth100Count += d100;
      existing.totalDurationSec += duration;
      existing.durationSamples += hasDuration;
    } else {
      store.stats.set(statKey, {
        dateUtc: params.dateUtc,
        entityType: params.entityType,
        entitySlug: params.entitySlug,
        locale: params.locale,
        views: 0,
        uniqueVisitors: 0,
        depth25Count: d25,
        depth50Count: d50,
        depth75Count: d75,
        depth100Count: d100,
        totalDurationSec: duration,
        durationSamples: hasDuration,
        desktopCount: 0,
        mobileCount: 0,
        tabletCount: 0,
      });
    }
  }

  async getOverview(range: AnalyticsRange): Promise<AnalyticsOverviewDTO> {
    const store = getDemoStore();
    const minDate = getMinDateForRange(range);
    const inRange = (d: string) => !minDate || d >= minDate;

    const stats = Array.from(store.stats.values()).filter((r) => inRange(r.dateUtc));
    const geos = Array.from(store.geos.values()).filter((r) => inRange(r.dateUtc));
    const refs = Array.from(store.refs.values()).filter((r) => inRange(r.dateUtc));

    let totalViews = 0;
    let uniqueVisitors = 0;
    let d25 = 0;
    let d50 = 0;
    let d75 = 0;
    let d100 = 0;
    let totalDur = 0;
    let durSamples = 0;
    const devices: AnalyticsDeviceBreakdown = { desktop: 0, mobile: 0, tablet: 0 };

    const slugAgg = new Map<
      string,
      {
        entityType: AnalyticsEntityType;
        entitySlug: string;
        views: number;
        uniqueVisitors: number;
        d25: number;
        d50: number;
        d75: number;
        d100: number;
        totalDur: number;
        durSamples: number;
      }
    >();

    for (const row of stats) {
      totalViews += row.views;
      uniqueVisitors += row.uniqueVisitors;
      d25 += row.depth25Count;
      d50 += row.depth50Count;
      d75 += row.depth75Count;
      d100 += row.depth100Count;
      totalDur += row.totalDurationSec;
      durSamples += row.durationSamples;
      devices.desktop += row.desktopCount;
      devices.mobile += row.mobileCount;
      devices.tablet += row.tabletCount;

      const key = `${row.entityType}:${row.entitySlug}`;
      const existing = slugAgg.get(key);
      if (existing) {
        existing.views += row.views;
        existing.uniqueVisitors += row.uniqueVisitors;
        existing.d25 += row.depth25Count;
        existing.d50 += row.depth50Count;
        existing.d75 += row.depth75Count;
        existing.d100 += row.depth100Count;
        existing.totalDur += row.totalDurationSec;
        existing.durSamples += row.durationSamples;
      } else {
        slugAgg.set(key, {
          entityType: row.entityType,
          entitySlug: row.entitySlug,
          views: row.views,
          uniqueVisitors: row.uniqueVisitors,
          d25: row.depth25Count,
          d50: row.depth50Count,
          d75: row.depth75Count,
          d100: row.depth100Count,
          totalDur: row.totalDurationSec,
          durSamples: row.durationSamples,
        });
      }
    }

    const topCityBySlug = new Map<string, { city: string; views: number }>();
    for (const g of geos) {
      const key = `${g.entityType}:${g.entitySlug}`;
      const current = topCityBySlug.get(key);
      if (!current || g.views > current.views) {
        topCityBySlug.set(key, { city: g.city, views: g.views });
      }
    }

    const provinces = buildProvinceStats(geos);
    const activeProvinces = new Set(
      provinces.filter((p) => p.city !== 'Bilinmiyor').map((p) => `${p.countryCode}:${p.city}`)
    ).size;

    const posts: AnalyticsContentItemDTO[] = MOCK_POSTS.map((post) => {
      const key = `POST:${post.slug}`;
      const agg = slugAgg.get(key);
      return {
        entityType: 'POST' as const,
        slug: post.slug,
        titleTr: post.titleTr,
        titleEn: post.titleEn,
        postType: post.type,
        publishedAt: post.publishedAt,
        views: agg?.views ?? 0,
        uniqueVisitors: agg?.uniqueVisitors ?? 0,
        avgReadDepthPct: agg
          ? computeAvgReadDepthPct(agg.views, agg.d25, agg.d50, agg.d75, agg.d100)
          : 0,
        avgDurationSec: agg ? computeAvgDuration(agg.totalDur, agg.durSamples) : 0,
        topCity: topCityBySlug.get(key)?.city ?? null,
      };
    }).sort((a, b) => b.views - a.views);

    const projects: AnalyticsContentItemDTO[] = MOCK_PROJECTS.map((proj) => {
      const key = `PROJECT:${proj.slug}`;
      const agg = slugAgg.get(key);
      return {
        entityType: 'PROJECT' as const,
        slug: proj.slug,
        titleTr: proj.titleTr,
        titleEn: proj.titleEn,
        views: agg?.views ?? 0,
        uniqueVisitors: agg?.uniqueVisitors ?? 0,
        avgReadDepthPct: agg
          ? computeAvgReadDepthPct(agg.views, agg.d25, agg.d50, agg.d75, agg.d100)
          : 0,
        avgDurationSec: agg ? computeAvgDuration(agg.totalDur, agg.durSamples) : 0,
        topCity: topCityBySlug.get(key)?.city ?? null,
      };
    }).sort((a, b) => b.views - a.views);

    const pages: AnalyticsPageStatDTO[] = Array.from(slugAgg.values())
      .filter((item) => item.entityType === 'PAGE')
      .map((item) => ({
        entityType: item.entityType,
        entitySlug: item.entitySlug,
        views: item.views,
        uniqueVisitors: item.uniqueVisitors,
      }))
      .sort((a, b) => b.views - a.views);

    return {
      mode: 'demo',
      range,
      kpis: {
        totalViews,
        uniqueVisitors,
        activeProvinces,
        avgReadDepthPct: computeAvgReadDepthPct(totalViews, d25, d50, d75, d100),
        avgDurationSec: computeAvgDuration(totalDur, durSamples),
      },
      dailySeries: buildDailySeries(stats),
      provinces,
      devices,
      referrers: buildReferrerStats(refs),
      posts,
      projects,
      pages,
    };
  }

  async getContentDetail(
    entityType: AnalyticsEntityType,
    slug: string,
    range: AnalyticsRange
  ): Promise<AnalyticsContentDetailDTO> {
    const store = getDemoStore();
    const minDate = getMinDateForRange(range);
    const match = (r: { dateUtc: string; entityType: AnalyticsEntityType; entitySlug: string }) =>
      r.entityType === entityType && r.entitySlug === slug && (!minDate || r.dateUtc >= minDate);

    const stats = Array.from(store.stats.values()).filter(match);
    const geos = Array.from(store.geos.values()).filter(match);
    const refs = Array.from(store.refs.values()).filter(match);

    const postMeta = entityType === 'POST' ? MOCK_POSTS.find((p) => p.slug === slug) : undefined;
    const projMeta =
      entityType === 'PROJECT' ? MOCK_PROJECTS.find((p) => p.slug === slug) : undefined;

    let views = 0;
    let uniqueVisitors = 0;
    let d25 = 0;
    let d50 = 0;
    let d75 = 0;
    let d100 = 0;
    let totalDur = 0;
    let durSamples = 0;
    const devices: AnalyticsDeviceBreakdown = { desktop: 0, mobile: 0, tablet: 0 };

    for (const row of stats) {
      views += row.views;
      uniqueVisitors += row.uniqueVisitors;
      d25 += row.depth25Count;
      d50 += row.depth50Count;
      d75 += row.depth75Count;
      d100 += row.depth100Count;
      totalDur += row.totalDurationSec;
      durSamples += row.durationSamples;
      devices.desktop += row.desktopCount;
      devices.mobile += row.mobileCount;
      devices.tablet += row.tabletCount;
    }

    return {
      mode: 'demo',
      range,
      entityType,
      slug,
      titleTr: postMeta?.titleTr ?? projMeta?.titleTr ?? slug,
      titleEn: postMeta?.titleEn ?? projMeta?.titleEn ?? slug,
      postType: postMeta?.type,
      views,
      uniqueVisitors,
      depthFunnel: { d25, d50, d75, d100 },
      avgDurationSec: computeAvgDuration(totalDur, durSamples),
      provinces: buildProvinceStats(geos),
      referrers: buildReferrerStats(refs),
      devices,
      dailySeries: buildDailySeries(stats),
    };
  }
}

export function getAnalyticsMode(): AnalyticsMode {
  return hasDatabaseUrl() ? 'supabase' : 'demo';
}

const demoAnalyticsRepo = new DemoMemoryAnalyticsRepository();

export function getAnalyticsRepository(): AnalyticsRepository {
  const prisma = getPrismaClient();
  if (prisma) {
    return new PrismaAnalyticsRepository(prisma);
  }
  if (process.env.NODE_ENV !== 'production') {
    return demoAnalyticsRepo;
  }
  throw new Error('Analytics database is not configured in production.');
}
