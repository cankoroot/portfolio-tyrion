import type {
  ChangelogType,
  ContactMessageInput,
  Locale,
  LocalizedChangelog,
  LocalizedPost,
  LocalizedProject,
  LocalizedQuote,
  LocalizedSideQuest,
  PostType,
  ProjectCategory,
  SiteConfigData,
  SiteNowData,
} from '@/types/content';

export interface ProjectQueryOptions {
  category?: ProjectCategory;
  featuredOnly?: boolean;
  limit?: number;
}

export interface PostQueryOptions {
  type?: PostType;
  tag?: string;
  featuredOnly?: boolean;
  limit?: number;
}

export interface ChangelogQueryOptions {
  type?: ChangelogType;
  limit?: number;
}

export interface ContentRepository {
  getProjects(
    locale: Locale,
    options?: ProjectQueryOptions
  ): Promise<LocalizedProject[]>;
  getProjectBySlug(
    locale: Locale,
    slug: string
  ): Promise<LocalizedProject | null>;
  getPosts(locale: Locale, options?: PostQueryOptions): Promise<LocalizedPost[]>;
  getPostBySlug(locale: Locale, slug: string): Promise<LocalizedPost | null>;
  getChangelogs(
    locale: Locale,
    options?: ChangelogQueryOptions
  ): Promise<LocalizedChangelog[]>;
  getSiteNow(): Promise<SiteNowData | null>;
  getSiteConfig(): Promise<SiteConfigData>;
  getQuotes(locale: Locale): Promise<LocalizedQuote[]>;
  getSideQuests(locale: Locale): Promise<LocalizedSideQuest[]>;
  createContactMessage(input: ContactMessageInput): Promise<{ id: string }>;
}
