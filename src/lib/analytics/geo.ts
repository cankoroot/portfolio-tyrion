import 'server-only';

export interface GeoInfo {
  countryCode: string;
  region: string;
  city: string;
}

const SAFE_GEO_TEXT = /^[\p{L}\p{N}\s\-'.()]+$/u;
const CONTROL_CHARS = /[\u0000-\u001f\u007f<>]/g;

function cleanGeoToken(raw: string | null | undefined, maxLen: number): string {
  if (!raw) return '';
  let decoded = raw;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    decoded = raw;
  }
  const cleaned = decoded
    .replace(CONTROL_CHARS, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
  if (!cleaned || !SAFE_GEO_TEXT.test(cleaned)) {
    return '';
  }
  return cleaned;
}

export function extractGeoFromHeaders(
  headers: Headers,
  isDemoLocal: boolean
): GeoInfo {
  const rawCountry =
    headers.get('x-vercel-ip-country') ?? headers.get('cf-ipcountry');
  const rawRegion =
    headers.get('x-vercel-ip-country-region') ?? headers.get('cf-region');
  const rawCity = headers.get('x-vercel-ip-city') ?? headers.get('cf-ipcity');

  const countryCodeRaw = cleanGeoToken(rawCountry, 2).toUpperCase();
  const countryCode = /^[A-Z]{2}$/.test(countryCodeRaw) ? countryCodeRaw : '';
  const region = cleanGeoToken(rawRegion, 32);
  const city = cleanGeoToken(rawCity, 64);

  if (countryCode || city) {
    return {
      countryCode: countryCode || 'XX',
      region,
      city: city || 'Bilinmiyor',
    };
  }

  if (isDemoLocal) {
    return {
      countryCode: 'TR',
      region: '34',
      city: 'İstanbul (Yerel)',
    };
  }

  return {
    countryCode: 'XX',
    region: '',
    city: 'Bilinmiyor',
  };
}

export function normalizeReferrerDomain(
  raw: string | null | undefined,
  ownHost: string | null
): string {
  if (!raw) {
    return 'direct';
  }
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 500) {
    return 'direct';
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return 'direct';
    }
    if (parsed.username || parsed.password) {
      return 'direct';
    }
    const hostname = parsed.hostname.toLowerCase().replace(/^www\./, '');
    if (
      !hostname ||
      hostname.length > 120 ||
      !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/.test(
        hostname
      )
    ) {
      return 'direct';
    }

    const ownNormalized = (ownHost ?? '')
      .split(':')[0]
      ?.trim()
      .toLowerCase()
      .replace(/^www\./, '');

    if (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '[::1]' ||
      hostname === '::1' ||
      (ownNormalized && hostname === ownNormalized)
    ) {
      return 'direct';
    }

    return hostname;
  } catch {
    return 'direct';
  }
}
