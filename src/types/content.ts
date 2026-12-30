export type Locale = 'tr' | 'en';

export type PostType = 'NEWS' | 'ARTICLE';

export type ProjectCategory =
  | 'FULLSTACK'
  | 'SYSTEMS'
  | 'MOBILE'
  | 'AI'
  | 'CREATIVE_3D';

export type ChangelogType = 'FEATURE' | 'IMPROVEMENT' | 'FIX' | 'LEARNING';

export type MessageStatus = 'NEW' | 'READ' | 'ARCHIVED';

export type PlaygroundPresetId =
  | 'motion'
  | 'queue'
  | 'sync'
  | 'shader'
  | 'slo'
  | 'rag'
  | 'cli'
  | 'oracle';

export interface ArchitectureNodeData {
  id: string;
  code: string;
  label: string;
  protocol: string;
  roleTr: string;
  roleEn: string;
  metric: string;
  position: { x: number; y: number };
}

export interface ArchitectureEdgeData {
  id: string;
  source: string;
  target: string;
  animated?: boolean;
  label?: string;
}

export interface ArchitectureGraphData {
  nodes: ArchitectureNodeData[];
  edges: ArchitectureEdgeData[];
}

export interface ProjectAdr {
  id: string;
  code: string;
  title: string;
  context: string;
  decision: string;
  tradeoff: string;
}

export interface ProjectGalleryItem {
  src: string;
  caption: string;
}

export interface ProjectMetric {
  labelTr: string;
  labelEn: string;
  value: string;
}

export interface LocalizedProjectMetric {
  label: string;
  value: string;
}

export type ProjectStickerColor = 'signal' | 'amber' | 'bone' | 'emerald';

export interface LocalizedProject {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  architecture: string | null;
  highlights: string[];
  category: ProjectCategory;
  techStack: string[];
  coverImage: string | null;
  liveUrl: string | null;
  githubUrl: string | null;
  year: number;
  status: string;
  metrics: LocalizedProjectMetric[];
  whyIBuiltIt: string | null;
  stickerEnabled: boolean;
  stickerText: string | null;
  stickerColor: ProjectStickerColor;
  featured: boolean;
  sortOrder: number;
  architectureGraph?: ArchitectureGraphData;
  playgroundPreset?: PlaygroundPresetId;
  adrs?: ProjectAdr[];
  gallery?: ProjectGalleryItem[];
  relatedPostSlugs?: string[];
  relatedChangelogVersions?: string[];
}

export interface LocalizedPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  type: PostType;
  tags: string[];
  readingTimeMin: number;
  sourceName: string | null;
  sourceUrl: string | null;
  featured: boolean;
  publishedAt: string;
  playgroundPreset?: PlaygroundPresetId;
  relatedProjectSlugs?: string[];
}

export interface LocalizedChangelog {
  id: string;
  version: string;
  title: string;
  summary: string;
  details: string | null;
  type: ChangelogType;
  tags: string[];
  releasedAt: string;
}

export interface SearchIndexItem {
  id: string;
  kind: 'project' | 'post' | 'changelog';
  title: string;
  subtitle: string;
  href: string;
  category?: ProjectCategory | PostType | ChangelogType;
  tags: string[];
}

export interface ContactMessageInput {
  name: string;
  email: string;
  subject: string | null;
  message: string;
  kvkkNoticeAck: boolean;
  kvkkAckAt: Date;
  policyVersion: string;
  crossBorderConsent: boolean;
  crossBorderConsentAt: Date | null;
  expiresAt: Date;
}

export interface ContactFieldErrors {
  name?: string[];
  email?: string[];
  subject?: string[];
  message?: string[];
  kvkkNoticeAck?: string[];
  crossBorderConsent?: string[];
  website?: string[];
}

export interface ContactActionState {
  status: 'idle' | 'success' | 'error';
  message?: string;
  fieldErrors?: ContactFieldErrors;
  submittedAt?: string;
}

export interface AdminActionResult<T = never> {
  ok: boolean;
  status: 401 | 403 | 400 | 500 | 200;
  error?: string;
  data?: T;
}

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export type SiteNowStatusMode = 'auto' | 'coding' | 'available' | 'afk';

export interface SiteNowData {
  slug: string;
  activeProject: {
    tr: string;
    en: string;
    slug: string;
    descTr: string;
    descEn: string;
    progress: number;
  };
  reading: {
    title: string;
    author: string;
    url: string | null;
  };
  movie: {
    title: string;
    directorYear: string;
  };
  language: {
    name: string;
    note: string;
  };
  learning: {
    tech: string;
    noteTr: string;
    noteEn: string;
  };
  statusNote: {
    tr: string;
    en: string;
  };
  statusMode: SiteNowStatusMode;
  updatedAt: string;
}

export type CopyOverrideKey =
  | 'hero.eyebrow'
  | 'hero.titleLine1'
  | 'hero.titleLine2'
  | 'hero.subtitle'
  | 'hero.primaryCta'
  | 'hero.secondaryCta'
  | 'hero.scrollHint'
  | 'whoami.title'
  | 'whoami.body'
  | 'about.title'
  | 'about.lead'
  | 'projects.title'
  | 'projects.description'
  | 'projects.viewAll'
  | 'projects.emptyState'
  | 'blog.title'
  | 'blog.description'
  | 'blog.viewAll'
  | 'blog.emptyState'
  | 'changelog.title'
  | 'changelog.description'
  | 'changelog.viewAll'
  | 'changelog.emptyState'
  | 'contact.title'
  | 'contact.description'
  | 'contact.form.submitIdle'
  | 'sideQuests.title'
  | 'sideQuests.description'
  | 'sideQuests.emptyState';

export interface CopyOverrides {
  tr?: Partial<Record<CopyOverrideKey, string>>;
  en?: Partial<Record<CopyOverrideKey, string>>;
}

export interface TerminalCustomCommand {
  command: string;
  descriptionTr: string;
  descriptionEn: string;
  responseTr: string;
  responseEn: string;
  enabled: boolean;
}

export interface SiteConfigData {
  slug: string;
  copyOverrides: CopyOverrides;
  showNowWidget: boolean;
  compactNow: {
    locationTr: string;
    locationEn: string;
    focusTr: string;
    focusEn: string;
    energyTr: string;
    energyEn: string;
    gameTr: string;
    gameEn: string;
  };
  avatar: {
    path: string | null;
    tooltipTr: string;
    tooltipEn: string;
  };
  terminalCommands: TerminalCustomCommand[];
  updatedAt: string;
}

export interface LocalizedQuote {
  id: string;
  text: string;
  author: string | null;
  sortOrder: number;
}

export type SideQuestKind = 'GAME_SERVER' | 'MOD' | 'SCRIPT' | 'EXPERIMENT';

export interface LocalizedSideQuest {
  id: string;
  slug: string;
  title: string;
  summary: string;
  kind: SideQuestKind;
  badge: string | null;
  techStack: string[];
  linkUrl: string | null;
  sortOrder: number;
}
