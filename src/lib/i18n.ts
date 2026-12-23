import trDict from '@/dictionaries/tr.json';
import enDict from '@/dictionaries/en.json';
import type { Locale } from '@/types/content';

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
