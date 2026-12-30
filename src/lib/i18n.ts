import trDict from '@/dictionaries/tr.json';
import enDict from '@/dictionaries/en.json';
import type { CopyOverrideKey, CopyOverrides, Locale } from '@/types/content';

export const LOCALES = ['tr', 'en'] as const satisfies readonly Locale[];
export const DEFAULT_LOCALE: Locale = 'tr';

export function isValidLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

function sanitizePathSegments(rawPath: string): string[] {
  const withoutControls = rawPath.replace(/[\u0000-\u001f\u007f]/g, '');
  const pathOnly = withoutControls.split(/[?#]/, 1)[0] ?? '';

  return pathOnly
    .split(/[\\/]+/)
    .filter((segment) => segment.length > 0 && segment !== '.' && segment !== '..');
}

export function localizeHref(locale: Locale, path = '/'): string {
  const withoutControls = path.replace(/[\u0000-\u001f\u007f]/g, '');
  const match = withoutControls.match(/^([^?#]*)([?#].*)?$/);
  const segments = sanitizePathSegments(match?.[1] ?? '');
  const suffix = (match?.[2] ?? '').replace(/\\/g, '');

  if (segments.length === 0) {
    return `/${locale}${suffix}`;
  }

  return `/${locale}/${segments.join('/')}${suffix}`;
}

export function switchLocalePath(pathname: string, targetLocale: Locale): string {
  const segments = sanitizePathSegments(pathname);

  if (segments.length === 0) {
    return `/${targetLocale}`;
  }

  if (isValidLocale(segments[0])) {
    segments[0] = targetLocale;
    return `/${segments.join('/')}`;
  }

  return `/${targetLocale}/${segments.join('/')}`;
}

export type Dictionary = typeof trDict;

const DICTIONARIES: Record<Locale, Dictionary> = {
  tr: trDict,
  en: enDict,
};

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}

function resolveOverrideValue(
  locale: Locale,
  overrides: CopyOverrides | null | undefined,
  key: CopyOverrideKey
): string | undefined {
  if (!overrides) return undefined;
  const primaryBucket = locale === 'tr' ? overrides.tr : overrides.en;
  const primary =
    primaryBucket && Object.hasOwn(primaryBucket, key)
      ? primaryBucket[key]?.trim()
      : undefined;
  if (primary) return primary;

  if (locale === 'en' && overrides.tr && Object.hasOwn(overrides.tr, key)) {
    const trFallback = overrides.tr[key]?.trim();
    if (trFallback) return trFallback;
  }

  return undefined;
}

export function mergeDictionary(
  locale: Locale,
  overrides?: CopyOverrides | null
): Dictionary {
  const base = DICTIONARIES[locale];
  if (!overrides) {
    return base;
  }

  const pick = (key: CopyOverrideKey, fallback: string): string =>
    resolveOverrideValue(locale, overrides, key) ?? fallback;

  return {
    ...base,
    hero: {
      ...base.hero,
      eyebrow: pick('hero.eyebrow', base.hero.eyebrow),
      titleLine1: pick('hero.titleLine1', base.hero.titleLine1),
      titleLine2: pick('hero.titleLine2', base.hero.titleLine2),
      subtitle: pick('hero.subtitle', base.hero.subtitle),
      primaryCta: pick('hero.primaryCta', base.hero.primaryCta),
      secondaryCta: pick('hero.secondaryCta', base.hero.secondaryCta),
      scrollHint: pick('hero.scrollHint', base.hero.scrollHint),
    },
    whoami: {
      ...base.whoami,
      title: pick('whoami.title', base.whoami.title),
      body: pick('whoami.body', base.whoami.body),
    },
    about: {
      ...base.about,
      title: pick('about.title', base.about.title),
      lead: pick('about.lead', base.about.lead),
    },
    projects: {
      ...base.projects,
      title: pick('projects.title', base.projects.title),
      description: pick('projects.description', base.projects.description),
      viewAll: pick('projects.viewAll', base.projects.viewAll),
      emptyState: pick('projects.emptyState', base.projects.emptyState),
    },
    blog: {
      ...base.blog,
      title: pick('blog.title', base.blog.title),
      description: pick('blog.description', base.blog.description),
      viewAll: pick('blog.viewAll', base.blog.viewAll),
      emptyState: pick('blog.emptyState', base.blog.emptyState),
    },
    changelog: {
      ...base.changelog,
      title: pick('changelog.title', base.changelog.title),
      description: pick('changelog.description', base.changelog.description),
      viewAll: pick('changelog.viewAll', base.changelog.viewAll),
      emptyState: pick('changelog.emptyState', base.changelog.emptyState),
    },
    contact: {
      ...base.contact,
      title: pick('contact.title', base.contact.title),
      description: pick('contact.description', base.contact.description),
      form: {
        ...base.contact.form,
        submitIdle: pick('contact.form.submitIdle', base.contact.form.submitIdle),
      },
    },
    sideQuests: {
      ...base.sideQuests,
      title: pick('sideQuests.title', base.sideQuests.title),
      description: pick('sideQuests.description', base.sideQuests.description),
      emptyState: pick('sideQuests.emptyState', base.sideQuests.emptyState),
    },
  };
}
