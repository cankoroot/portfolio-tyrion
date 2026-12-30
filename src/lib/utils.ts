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
const SAFE_LOCAL_AVATAR_IMAGE =
  /^\/(?:avatar\.(?:png|jpe?g|webp|avif)|avatar\/[a-z0-9_-]+\.(?:png|jpe?g|webp|avif))$/i;
const SAFE_RASTER_PATH_EXT = /\.(png|jpe?g|webp|avif)$/i;
const PRIVATE_OR_LOCAL_HOST =
  /^(localhost|127\.\d+\.\d+\.\d+|0\.0\.0\.0|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|169\.254\.\d+\.\d+|172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+|\[?::1\]?|\[?fe80:.*|.*\.local|.*\.internal)$/i;

export function safeMediaPath(url: string | null | undefined): string | null {
  if (typeof url !== 'string') {
    return null;
  }

  const trimmed = url.trim();
  if (
    !trimmed ||
    trimmed.includes('..') ||
    trimmed.includes('\\') ||
    /%25|%2e|%2f|%5c/i.test(trimmed) ||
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
    if (
      parsed.protocol !== 'https:' ||
      PRIVATE_OR_LOCAL_HOST.test(parsed.hostname)
    ) {
      return null;
    }
    let decodedPath = parsed.pathname;
    try {
      decodedPath = decodeURIComponent(decodedPath);
      if (/%[0-9a-f]{2}/i.test(decodedPath)) {
        decodedPath = decodeURIComponent(decodedPath);
      }
    } catch {
      return null;
    }
    if (
      decodedPath.includes('..') ||
      decodedPath.includes('\\') ||
      /\.svgz?$/i.test(parsed.pathname) ||
      /\.svgz?$/i.test(decodedPath)
    ) {
      return null;
    }
    return external;
  } catch {
    return null;
  }
}

export function safeAvatarPath(url: string | null | undefined): string | null {
  if (typeof url !== 'string') {
    return null;
  }

  const trimmed = url.trim();
  if (
    !trimmed ||
    trimmed.includes('..') ||
    trimmed.includes('\\') ||
    /%25|%2e|%2f|%5c/i.test(trimmed) ||
    /[\u0000-\u001f\u007f]/.test(trimmed)
  ) {
    return null;
  }

  if (SAFE_LOCAL_AVATAR_IMAGE.test(trimmed) || SAFE_LOCAL_PROJECT_IMAGE.test(trimmed)) {
    return trimmed;
  }

  const external = safeExternalUrl(trimmed);
  if (!external) {
    return null;
  }

  try {
    const parsed = new URL(external);
    if (
      parsed.protocol !== 'https:' ||
      PRIVATE_OR_LOCAL_HOST.test(parsed.hostname)
    ) {
      return null;
    }
    let decodedPath = parsed.pathname;
    try {
      decodedPath = decodeURIComponent(decodedPath);
      if (/%[0-9a-f]{2}/i.test(decodedPath)) {
        decodedPath = decodeURIComponent(decodedPath);
      }
    } catch {
      return null;
    }
    if (
      decodedPath.includes('..') ||
      decodedPath.includes('\\') ||
      /\.svgz?$/i.test(parsed.pathname) ||
      /\.svgz?$/i.test(decodedPath) ||
      !SAFE_RASTER_PATH_EXT.test(decodedPath)
    ) {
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
