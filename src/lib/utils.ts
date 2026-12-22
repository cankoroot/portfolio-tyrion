import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { Locale } from '@/types/content';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatDate(
  iso: string | Date,
  locale: Locale,
  options?: Intl.DateTimeFormatOptions
): string {
  const date = typeof iso === 'string' ? new Date(iso) : iso;
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const formatter = new Intl.DateTimeFormat(
    locale === 'tr' ? 'tr-TR' : 'en-US',
    options ?? {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    }
  );

  return formatter.format(date);
}

const CONTROL_CHAR_PATTERN = /[\u0000-\u001f\u007f]/;

export function isSafeInternalPath(path: string | null | undefined): boolean {
  if (typeof path !== 'string') {
    return false;
  }

  const trimmed = path.trim();
  if (
    !trimmed.startsWith('/') ||
    trimmed.startsWith('//') ||
    trimmed.startsWith('/\\') ||
    trimmed.includes('\\') ||
    CONTROL_CHAR_PATTERN.test(trimmed)
  ) {
    return false;
  }

  return true;
}

export function safeExternalUrl(url: string | null | undefined): string | null {
  if (typeof url !== 'string') {
    return null;
  }

  const trimmed = url.trim();
  if (
    !trimmed ||
    CONTROL_CHAR_PATTERN.test(trimmed) ||
    !/^https?:\/\//i.test(trimmed)
  ) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    if (!parsed.hostname || parsed.username || parsed.password) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

const TURKISH_CHAR_MAP: Record<string, string> = {
  ç: 'c',
  Ç: 'c',
  ğ: 'g',
  Ğ: 'g',
  ı: 'i',
  I: 'i',
  İ: 'i',
  ö: 'o',
  Ö: 'o',
  ş: 's',
  Ş: 's',
  ü: 'u',
  Ü: 'u',
};

const SAFE_LOCAL_PROJECT_IMAGE = /^\/projects\/[a-z0-9-]+\.(png|jpe?g|webp|avif)$/i;

export function safeMediaPath(url: string | null | undefined): string | null {
  if (typeof url !== 'string') {
    return null;
  }

  const trimmed = url.trim();
  if (
    !trimmed ||
    trimmed.includes('..') ||
    trimmed.includes('\\') ||
    /%2e|%2f|%5c/i.test(trimmed) ||
    /[\u0000-\u001f\u007f]/.test(trimmed)
  ) {
    return null;
  }

  if (SAFE_LOCAL_PROJECT_IMAGE.test(trimmed)) {
    return trimmed;
  }

  const external = safeExternalUrl(trimmed);
  if (!external) {
    return null;
  }

  try {
    const parsed = new URL(external);
    // Reject plain HTTP (mixed content) and SVG/SVGZ (scriptable image format) for remote covers.
    if (parsed.protocol !== 'https:' || /\.svgz?$/i.test(parsed.pathname)) {
      return null;
    }
    return external;
  } catch {
    return null;
  }
}

export function slugifyHeading(text: string): string {
  const transliterated = text
    .trim()
    .replace(/[çÇğĞıIİöÖşŞüÜ]/g, (char) => TURKISH_CHAR_MAP[char] ?? char)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  return transliterated
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function estimateReadingTime(text: string): number {
  const words = text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*_`\-[\]()]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  return Math.max(1, Math.ceil(words / 200));
}
