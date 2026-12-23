'use client';

import * as React from 'react';
import { isSafeInternalPath } from '@/lib/utils';

export const BOOKMARKS_STORAGE_KEY = 'cankoroot_bookmarks_v1';
export const BOOKMARKS_CHANGE_EVENT = 'cankoroot:bookmarks-change';
const MAX_BOOKMARKS = 100;
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export interface BookmarkItem {
  kind: 'project' | 'post';
  slug: string;
  title: string;
  href: string;
  savedAt: string;
}

const EMPTY_BOOKMARKS: BookmarkItem[] = [];

let cachedRaw: string | null | undefined;
let cachedItems: BookmarkItem[] = EMPTY_BOOKMARKS;

function isValidSlug(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 160 || FORBIDDEN_KEYS.has(trimmed)) {
    return false;
  }
  return /^[a-z0-9][a-z0-9_-]*$/i.test(trimmed);
}

function sanitizeBookmark(raw: unknown): BookmarkItem | null {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return null;
  }

  const candidate = raw as Record<string, unknown>;
  const kind = candidate.kind;
  const slug = typeof candidate.slug === 'string' ? candidate.slug.trim() : '';
  const title =
    typeof candidate.title === 'string'
      ? candidate.title.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 180)
      : '';
  const href = typeof candidate.href === 'string' ? candidate.href.trim() : '';
  const savedAt =
    typeof candidate.savedAt === 'string' && !Number.isNaN(Date.parse(candidate.savedAt))
      ? candidate.savedAt
      : new Date().toISOString();

  if ((kind !== 'project' && kind !== 'post') || !isValidSlug(slug) || !title) {
    return null;
  }
  if (!isSafeInternalPath(href) || FORBIDDEN_KEYS.has(href.toLowerCase())) {
    return null;
  }
  const lowerHref = href.toLowerCase();
  if (
    lowerHref.includes('..') ||
    /^\/(?:(?:tr|en)\/)?(?:admin|api)(?:\/|$|\?|#)/i.test(lowerHref)
  ) {
    return null;
  }

  return { kind, slug, title, href, savedAt };
}

function readBookmarksSnapshot(): BookmarkItem[] {
  if (typeof window === 'undefined') {
    return EMPTY_BOOKMARKS;
  }

  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(BOOKMARKS_STORAGE_KEY);
  } catch {
    return EMPTY_BOOKMARKS;
  }

  if (raw === cachedRaw) {
    return cachedItems;
  }

  cachedRaw = raw;
  if (!raw) {
    cachedItems = EMPTY_BOOKMARKS;
    return cachedItems;
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      cachedItems = EMPTY_BOOKMARKS;
      return cachedItems;
    }

    const seen = new Set<string>();
    const valid: BookmarkItem[] = [];
    for (const entry of parsed) {
      if (valid.length >= MAX_BOOKMARKS) break;
      const item = sanitizeBookmark(entry);
      if (!item) continue;
      const id = `${item.kind}:${item.slug}`;
      if (seen.has(id)) continue;
      seen.add(id);
      valid.push(item);
    }

    cachedItems = valid.length > 0 ? valid : EMPTY_BOOKMARKS;
    return cachedItems;
  } catch {
    cachedItems = EMPTY_BOOKMARKS;
    return cachedItems;
  }
}

function writeBookmarks(items: BookmarkItem[]): void {
  if (typeof window === 'undefined') {
    return;
  }

  const trimmed = items.slice(0, MAX_BOOKMARKS);
  try {
    const serialized = JSON.stringify(trimmed);
    window.localStorage.setItem(BOOKMARKS_STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedItems = trimmed.length > 0 ? trimmed : EMPTY_BOOKMARKS;
  } catch {
    // Ignore storage quota/privacy mode failures silently.
  }

  try {
    window.dispatchEvent(new CustomEvent(BOOKMARKS_CHANGE_EVENT));
  } catch {
    // Ignore event dispatch failures.
  }
}

function subscribeBookmarks(callback: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === BOOKMARKS_STORAGE_KEY) {
      cachedRaw = undefined;
      callback();
    }
  };
  const onLocalChange = () => {
    callback();
  };

  window.addEventListener('storage', onStorage);
  window.addEventListener(BOOKMARKS_CHANGE_EVENT, onLocalChange);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(BOOKMARKS_CHANGE_EVENT, onLocalChange);
  };
}

export function useBookmarks() {
  const bookmarks = React.useSyncExternalStore(
    subscribeBookmarks,
    readBookmarksSnapshot,
    () => EMPTY_BOOKMARKS
  );

  const isBookmarked = React.useCallback(
    (kind: 'project' | 'post', slug: string): boolean =>
      bookmarks.some((item) => item.kind === kind && item.slug === slug),
    [bookmarks]
  );

  const toggleBookmark = React.useCallback(
    (item: Omit<BookmarkItem, 'savedAt'>) => {
      const current = readBookmarksSnapshot();
      const exists = current.some(
        (entry) => entry.kind === item.kind && entry.slug === item.slug
      );
      if (exists) {
        writeBookmarks(
          current.filter(
            (entry) => !(entry.kind === item.kind && entry.slug === item.slug)
          )
        );
        return;
      }

      const clean = sanitizeBookmark({
        ...item,
        savedAt: new Date().toISOString(),
      });
      if (!clean) {
        return;
      }
      writeBookmarks([clean, ...current]);
    },
    []
  );

  const removeBookmark = React.useCallback(
    (kind: 'project' | 'post', slug: string) => {
      const current = readBookmarksSnapshot();
      writeBookmarks(
        current.filter((entry) => !(entry.kind === kind && entry.slug === slug))
      );
    },
    []
  );

  const clearBookmarks = React.useCallback(() => {
    writeBookmarks([]);
  }, []);

  return {
    bookmarks,
    count: bookmarks.length,
    isBookmarked,
    toggleBookmark,
    removeBookmark,
    clearBookmarks,
  };
}
