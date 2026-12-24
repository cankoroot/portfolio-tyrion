import type { NextRequest } from 'next/server';

const CONTROL_CHAR_PATTERN = /[\u0000-\u001f\u007f]/;
const SAFE_HOST_PATTERN =
  /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*|\[[0-9a-f:]+\])(?::(\d{1,5}))?$/i;
const INTERNAL_HOSTNAMES = new Set([
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  '::',
  '[::]',
  '::1',
  '[::1]',
]);
const LOOPBACK_IPV4_PATTERN = /^127(?:\.\d{1,3}){3}$/;

function isUnspecifiedHostname(hostname: string): boolean {
  const normalized = hostname.toLowerCase().replace(/\.$/, '');
  return normalized === '0.0.0.0' || normalized === '::' || normalized === '[::]';
}

function isInternalHostname(hostname: string): boolean {
  const normalized = hostname.toLowerCase().replace(/\.$/, '');
  return (
    INTERNAL_HOSTNAMES.has(normalized) || LOOPBACK_IPV4_PATTERN.test(normalized)
  );
}

function extractHostname(host: string): string {
  try {
    return new URL(`http://${host}`).hostname.toLowerCase();
  } catch {
    return '';
  }
}

function parseSingleOrigin(raw: string | undefined): string | null {
  const trimmed = (raw ?? '').trim();
  if (!trimmed || CONTROL_CHAR_PATTERN.test(trimmed)) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    if (
      (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') ||
      !parsed.hostname ||
      parsed.username ||
      parsed.password
    ) {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}

function resolveConfiguredProductionOrigin(): string | null {
  for (const raw of [process.env.SITE_URL, process.env.NEXT_PUBLIC_SITE_URL]) {
    const origin = parseSingleOrigin(raw);
    if (!origin) continue;
    const configuredHost = new URL(origin).hostname.toLowerCase();
    if (!isInternalHostname(configuredHost)) {
      return origin;
    }
  }
  return null;
}

function parseSafeHeaderHost(request: NextRequest): string | null {
  const raw =
    request.headers.get('x-forwarded-host')?.split(',')[0]?.trim() ||
    request.headers.get('host')?.trim() ||
    '';
  if (!raw || raw.length > 255 || CONTROL_CHAR_PATTERN.test(raw)) {
    return null;
  }

  const match = SAFE_HOST_PATTERN.exec(raw);
  if (!match) {
    return null;
  }

  if (match[1]) {
    const port = Number(match[1]);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      return null;
    }
  }

  return raw.toLowerCase();
}

function resolveProto(request: NextRequest, hostname: string): 'http' | 'https' {
  const forwardedProto = request.headers
    .get('x-forwarded-proto')
    ?.split(',')[0]
    ?.trim()
    .toLowerCase();
  if (forwardedProto === 'https' || forwardedProto === 'http') {
    return forwardedProto;
  }
  if (request.nextUrl.protocol === 'https:') {
    return 'https';
  }
  if (process.env.NODE_ENV === 'production' && !isInternalHostname(hostname)) {
    return 'https';
  }
  return 'http';
}

export function resolvePublicOrigin(request: NextRequest): string {
  const isProd = process.env.NODE_ENV === 'production';

  if (isProd) {
    const configuredOrigin = resolveConfiguredProductionOrigin();
    if (configuredOrigin) {
      return configuredOrigin;
    }
  }

  const headerHost = parseSafeHeaderHost(request);
  if (headerHost) {
    const hostname = extractHostname(headerHost);
    if (
      hostname &&
      !isUnspecifiedHostname(hostname) &&
      (!isProd || !isInternalHostname(hostname))
    ) {
      try {
        const candidate = new URL(`${resolveProto(request, hostname)}://${headerHost}`);
        if (
          (candidate.protocol === 'http:' || candidate.protocol === 'https:') &&
          !candidate.username &&
          !candidate.password &&
          !isUnspecifiedHostname(candidate.hostname) &&
          (!isProd || !isInternalHostname(candidate.hostname))
        ) {
          return candidate.origin;
        }
      } catch {
        // Fall back to request.nextUrl.origin if header canonicalization fails.
      }
    }
  }

  return request.nextUrl.origin;
}
