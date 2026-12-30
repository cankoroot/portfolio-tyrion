'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ArrowUpRight, Search } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { BookmarkButton } from '@/components/ui/BookmarkButton';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/input';
import { useLanguage } from '@/contexts/LanguageContext';
import { localizeHref } from '@/lib/i18n';
import { cn, formatDate } from '@/lib/utils';
import type { Locale, LocalizedPost, PostType } from '@/types/content';

const MAX_QUERY_LEN = 120;
const VALID_TYPES = new Set<string>(['ALL', 'ARTICLE', 'NEWS']);

export interface BlogArchiveClientProps {
  locale: Locale;
  posts: LocalizedPost[];
}

export function BlogArchiveClient({ locale, posts }: BlogArchiveClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const dict = useLanguage().dict.blog;

  const allTags = React.useMemo(() => {
    const tagSet = new Set<string>();
    for (const post of posts) {
      for (const tag of post.tags) {
        tagSet.add(tag);
      }
    }
    return ['ALL', ...Array.from(tagSet).sort((a, b) => a.localeCompare(b))];
  }, [posts]);

  const validTagSet = React.useMemo(() => new Set(allTags), [allTags]);

  const rawType = (searchParams.get('type') ?? 'ALL').toUpperCase();
  const selectedType: PostType | 'ALL' = VALID_TYPES.has(rawType)
    ? (rawType as PostType | 'ALL')
    : 'ALL';

  const rawTag = searchParams.get('tag') ?? 'ALL';
  const selectedTag = validTagSet.has(rawTag) ? rawTag : 'ALL';

  const urlQuery = (searchParams.get('q') ?? '').slice(0, MAX_QUERY_LEN);
  const [queryDraft, setQueryDraft] = React.useState(urlQuery);

  const replaceParams = React.useCallback(
    (updates: { type?: PostType | 'ALL'; tag?: string; q?: string }) => {
      const params = new URLSearchParams(searchParams.toString());
      const nextType = updates.type ?? selectedType;
      const nextTag = updates.tag ?? selectedTag;
      const nextQ = (updates.q ?? queryDraft).slice(0, MAX_QUERY_LEN).trim();

      if (nextType === 'ALL') params.delete('type');
      else params.set('type', nextType);

      if (nextTag === 'ALL') params.delete('tag');
      else params.set('tag', nextTag);

      if (!nextQ) params.delete('q');
      else params.set('q', nextQ);

      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, queryDraft, router, searchParams, selectedTag, selectedType]
  );

  // Debounced URL sync for search input
  React.useEffect(() => {
    const trimmed = queryDraft.slice(0, MAX_QUERY_LEN).trim();
    if (trimmed === urlQuery.trim()) {
      return;
    }
    const timer = window.setTimeout(() => {
      replaceParams({ q: trimmed });
    }, 260);
    return () => window.clearTimeout(timer);
  }, [queryDraft, urlQuery, replaceParams]);

  const filtered = React.useMemo(() => {
    const needle = queryDraft.trim().toLowerCase();
    return posts.filter((post) => {
      if (selectedType !== 'ALL' && post.type !== selectedType) return false;
      if (selectedTag !== 'ALL' && !post.tags.includes(selectedTag)) return false;
      if (needle) {
        const hay = `${post.title} ${post.excerpt} ${post.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [posts, selectedType, selectedTag, queryDraft]);

  const showEditorialSplit =
    selectedType === 'ALL' && !queryDraft.trim() && selectedTag === 'ALL';
  const leadPost = showEditorialSplit
    ? filtered.find((p) => p.featured) ?? filtered[0]
    : null;
  const remaining = leadPost
    ? filtered.filter((p) => p.id !== leadPost.id)
    : filtered;
  const articleList = remaining.filter((p) => p.type === 'ARTICLE');
  const newsList = remaining.filter((p) => p.type === 'NEWS');

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 border-b border-[#f0ede6]/12 pb-6 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label={dict.title}>
          {(['ALL', 'ARTICLE', 'NEWS'] as const).map((type) => {
            const active = selectedType === type;
            const label = type === 'ALL' ? dict.allFilter : dict.types[type];
            return (
              <button
                key={type}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => replaceParams({ type })}
                className={cn(
                  'rounded-[2px] border px-3 py-1.5 font-mono text-[11px] tracking-[0.12em] uppercase transition-colors',
                  active
                    ? 'border-[#ff4d00] bg-[#ff4d00] font-semibold text-[#0a0b0c]'
                    : 'border-[#f0ede6]/14 bg-[#121316] text-[#8a8984] hover:border-[#f0ede6]/35 hover:text-[#f0ede6]'
                )}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8a8984]" />
          <Input
            type="search"
            maxLength={MAX_QUERY_LEN}
            value={queryDraft}
            onChange={(event) =>
              setQueryDraft(event.target.value.slice(0, MAX_QUERY_LEN))
            }
            placeholder={
              locale === 'tr' ? 'Başlık veya etiket...' : 'Filter title or tag...'
            }
            className="h-9 pl-9 font-mono text-xs"
            aria-label={locale === 'tr' ? 'Yazı ara' : 'Search articles'}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {allTags.map((tag) => {
          const active = selectedTag === tag;
          return (
            <button
              key={tag}
              type="button"
              onClick={() => replaceParams({ tag })}
              className={cn(
                'rounded-[1px] border px-2 py-0.5 font-mono text-[10px] tracking-[0.12em] uppercase transition-colors',
                active
                  ? 'border-[#ff4d00] bg-[#ff4d00]/12 text-[#ff4d00]'
                  : 'border-[#f0ede6]/10 text-[#8a8984] hover:border-[#f0ede6]/25 hover:text-[#f0ede6]'
              )}
            >
              {tag === 'ALL' ? dict.allFilter : `#${tag}`}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          code="ARCHIVE // 0"
          icon={Search}
          title={dict.emptyState}
          actionLabel={dict.resetFilters}
          onAction={() => {
            setQueryDraft('');
            replaceParams({ type: 'ALL', tag: 'ALL', q: '' });
          }}
        />
      ) : showEditorialSplit ? (
        <div className="space-y-12">
          {leadPost ? (
            <div className="border-b border-[#f0ede6]/14 pb-10">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <Badge variant="signal">{dict.leadStory}</Badge>
                  <time className="font-mono text-[11px] text-[#8a8984]">
                    {formatDate(leadPost.publishedAt, locale)}
                  </time>
                  <span className="font-mono text-[11px] text-[#8a8984]">
                    / {leadPost.readingTimeMin} {dict.readingTimeSuffix}
                  </span>
                  {leadPost.type === 'NEWS' && leadPost.sourceName ? (
                    <span className="font-mono text-[10px] tracking-[0.12em] text-[#ff4d00] uppercase">
                      / {dict.sourceLabel}: {leadPost.sourceName}
                    </span>
                  ) : null}
                </div>
                <BookmarkButton
                  locale={locale}
                  kind="post"
                  slug={leadPost.slug}
                  title={leadPost.title}
                  href={localizeHref(locale, `/blog/${encodeURIComponent(leadPost.slug)}`)}
                />
              </div>
              <Link
                href={localizeHref(locale, `/blog/${encodeURIComponent(leadPost.slug)}`)}
                data-cursor="read"
                className="group block"
              >
                <h2 className="font-display mt-5 max-w-4xl text-3xl font-semibold leading-[1.06] tracking-[-0.03em] text-[#f0ede6] transition-colors group-hover:text-[#ff4d00] sm:text-5xl">
                  {leadPost.title}
                </h2>
                <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#8a8984]">
                  {leadPost.excerpt}
                </p>
              </Link>
            </div>
          ) : null}

          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="mb-4 font-mono text-[11px] tracking-[0.18em] text-[#8a8984] uppercase">
                {dict.articlesLabel}
              </p>
              <div className="divide-y divide-[#f0ede6]/12 border-t border-[#f0ede6]/12">
                {articleList.map((post) => {
                  const href = localizeHref(
                    locale,
                    `/blog/${encodeURIComponent(post.slug)}`
                  );
                  return (
                    <div key={post.id} className="group flex flex-col gap-3 py-7">
                      <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] text-[#8a8984]">
                        <div className="flex items-center gap-3">
                          <time>{formatDate(post.publishedAt, locale)}</time>
                          <span>/</span>
                          <span>
                            {post.readingTimeMin} {dict.readingTimeSuffix}
                          </span>
                        </div>
                        <BookmarkButton
                          locale={locale}
                          kind="post"
                          slug={post.slug}
                          title={post.title}
                          href={href}
                          compact
                        />
                      </div>
                      <Link href={href} data-cursor="read" className="block space-y-2">
                        <div className="flex items-start justify-between gap-4">
                          <h3 className="font-display text-2xl font-medium tracking-[-0.025em] text-[#f0ede6] transition-colors group-hover:text-[#ff4d00]">
                            {post.title}
                          </h3>
                          <ArrowUpRight className="mt-1.5 h-5 w-5 shrink-0 text-[#8a8984] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#ff4d00]" />
                        </div>
                        <p className="max-w-2xl text-sm leading-relaxed text-[#8a8984]">
                          {post.excerpt}
                        </p>
                      </Link>
                    </div>
                  );
                })}
              </div>
            </div>

            <aside className="lg:col-span-4 lg:border-l lg:border-[#f0ede6]/12 lg:pl-8">
              <p className="mb-4 font-mono text-[11px] tracking-[0.18em] text-[#ff4d00] uppercase">
                {dict.telegraphLabel}
              </p>
              <div className="divide-y divide-[#f0ede6]/10 border-t border-[#f0ede6]/12">
                {newsList.map((item) => {
                  const href = localizeHref(
                    locale,
                    `/blog/${encodeURIComponent(item.slug)}`
                  );
                  return (
                    <div key={item.id} className="group space-y-2 py-5">
                      <div className="flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.12em] text-[#8a8984] uppercase">
                        <div className="flex items-center gap-2">
                          <time>{formatDate(item.publishedAt, locale)}</time>
                          {item.sourceName ? (
                            <span className="text-[#ff4d00]">{item.sourceName}</span>
                          ) : null}
                        </div>
                        <BookmarkButton
                          locale={locale}
                          kind="post"
                          slug={item.slug}
                          title={item.title}
                          href={href}
                          compact
                        />
                      </div>
                      <Link href={href} data-cursor="read" className="block space-y-1.5">
                        <h3 className="text-sm font-medium leading-snug text-[#f0ede6] transition-colors group-hover:text-[#ff4d00]">
                          {item.title}
                        </h3>
                        <p className="text-xs leading-relaxed text-[#8a8984]">
                          {item.excerpt}
                        </p>
                      </Link>
                    </div>
                  );
                })}
              </div>
            </aside>
          </div>
        </div>
      ) : (
        <div className="divide-y divide-[#f0ede6]/12 border-t border-[#f0ede6]/12">
          {filtered.map((post) => {
            const href = localizeHref(
              locale,
              `/blog/${encodeURIComponent(post.slug)}`
            );
            return (
              <div
                key={post.id}
                className="group grid gap-4 py-7 md:grid-cols-12 md:items-start"
              >
                <div className="flex items-center gap-3 md:col-span-3 md:flex-col md:items-start md:gap-2">
                  <Badge variant={post.type === 'NEWS' ? 'bone' : 'signal'}>
                    {dict.types[post.type]}
                  </Badge>
                  <time className="font-mono text-[11px] text-[#8a8984]">
                    {formatDate(post.publishedAt, locale)}
                  </time>
                  <span className="font-mono text-[11px] text-[#8a8984]">
                    {post.readingTimeMin} {dict.readingTimeSuffix}
                  </span>
                </div>
                <Link href={href} data-cursor="read" className="space-y-2 md:col-span-7">
                  <h2 className="font-display text-xl font-medium tracking-[-0.02em] text-[#f0ede6] transition-colors group-hover:text-[#ff4d00] sm:text-2xl">
                    {post.title}
                  </h2>
                  <p className="text-sm leading-relaxed text-[#8a8984]">
                    {post.excerpt}
                  </p>
                  {post.type === 'NEWS' && post.sourceName ? (
                    <p className="font-mono text-[10px] tracking-[0.12em] text-[#ff4d00] uppercase">
                      {dict.sourceLabel}: {post.sourceName}
                    </p>
                  ) : null}
                </Link>
                <div className="flex items-center gap-2 md:col-span-2 md:justify-end">
                  <BookmarkButton
                    locale={locale}
                    kind="post"
                    slug={post.slug}
                    title={post.title}
                    href={href}
                    compact
                  />
                  <Link
                    href={href}
                    aria-label={post.title}
                    className="inline-flex h-8 w-8 items-center justify-center text-[#8a8984] transition-transform hover:-translate-y-0.5 hover:translate-x-0.5 hover:text-[#ff4d00]"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
