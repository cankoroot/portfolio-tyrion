export type AnalyticsEntityType = 'PAGE' | 'POST' | 'PROJECT';

export type AnalyticsRange = '24h' | '7d' | '30d' | 'all';

export type DeviceClass = 'DESKTOP' | 'MOBILE' | 'TABLET';

export type AnalyticsMode = 'supabase' | 'demo';

export interface AnalyticsMilestones {
  d25: boolean;
  d50: boolean;
  d75: boolean;
  d100: boolean;
}

export interface AnalyticsCollectInput {
  kind: 'pageview' | 'engagement';
  entityType: AnalyticsEntityType;
  entitySlug: string;
  locale: 'tr' | 'en';
  referrer?: string;
  depthReached?: number;
  durationSec?: number;
  milestones?: AnalyticsMilestones;
}

export interface AnalyticsDailyPoint {
  dateUtc: string;
  views: number;
  uniqueVisitors: number;
}

export interface AnalyticsProvinceStat {
  city: string;
  region: string;
  countryCode: string;
  views: number;
  uniqueVisitors: number;
  sharePct: number;
}

export interface AnalyticsDeviceBreakdown {
  desktop: number;
  mobile: number;
  tablet: number;
}

export interface AnalyticsReferrerStat {
  domain: string;
  views: number;
}

export interface AnalyticsContentItemDTO {
  entityType: 'POST' | 'PROJECT';
  slug: string;
  titleTr: string;
  titleEn: string;
  postType?: 'NEWS' | 'ARTICLE';
  publishedAt?: string | null;
  views: number;
  uniqueVisitors: number;
  avgReadDepthPct: number;
  avgDurationSec: number;
  topCity: string | null;
}

export interface AnalyticsPageStatDTO {
  entityType: AnalyticsEntityType;
  entitySlug: string;
  views: number;
  uniqueVisitors: number;
}

export interface AnalyticsOverviewDTO {
  mode: AnalyticsMode;
  range: AnalyticsRange;
  kpis: {
    totalViews: number;
    uniqueVisitors: number;
    activeProvinces: number;
    avgReadDepthPct: number;
    avgDurationSec: number;
  };
  dailySeries: AnalyticsDailyPoint[];
  provinces: AnalyticsProvinceStat[];
  devices: AnalyticsDeviceBreakdown;
  referrers: AnalyticsReferrerStat[];
  posts: AnalyticsContentItemDTO[];
  projects: AnalyticsContentItemDTO[];
  pages: AnalyticsPageStatDTO[];
}

export interface AnalyticsContentDetailDTO {
  mode: AnalyticsMode;
  range: AnalyticsRange;
  entityType: AnalyticsEntityType;
  slug: string;
  titleTr: string;
  titleEn: string;
  postType?: 'NEWS' | 'ARTICLE';
  views: number;
  uniqueVisitors: number;
  depthFunnel: {
    d25: number;
    d50: number;
    d75: number;
    d100: number;
  };
  avgDurationSec: number;
  provinces: AnalyticsProvinceStat[];
  referrers: AnalyticsReferrerStat[];
  devices: AnalyticsDeviceBreakdown;
  dailySeries: AnalyticsDailyPoint[];
}
