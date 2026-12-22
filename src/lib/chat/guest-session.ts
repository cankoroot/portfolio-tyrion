import 'server-only';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import type { NextRequest, NextResponse } from 'next/server';

export const CHAT_COOKIE_NAME = 'cankoroot_chat_session';
export const CHAT_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

export function isSameOriginRequest(request: NextRequest): boolean {
  const secFetchSite = request.headers.get('sec-fetch-site')?.trim().toLowerCase();
  if (secFetchSite === 'cross-site') {
    return false;
  }

  const origin = request.headers.get('origin')?.trim();
  if (!origin) {
    return true;
  }

  const expectedHost = (
    request.headers.get('x-forwarded-host')?.split(',')[0] ??
    request.headers.get('host') ??
    request.nextUrl.host
  )
    .trim()
    .toLowerCase();

  if (!expectedHost) {
    return false;
  }

  try {
    const parsedOrigin = new URL(origin);
    if (parsedOrigin.protocol !== 'http:' && parsedOrigin.protocol !== 'https:') {
      return false;
    }
    return parsedOrigin.host.toLowerCase() === expectedHost;
  } catch {
    return false;
  }
}

export function generateGuestToken(): string {
  return randomBytes(32).toString('base64url');
}

export function generateRealtimeSecret(): string {
  return randomBytes(24).toString('base64url');
}

export function hashGuestToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function verifyGuestTokenHash(token: string, expectedHash: string): boolean {
  if (!token || !expectedHash) {
    return false;
  }
  const actualBuf = Buffer.from(hashGuestToken(token), 'hex');
  const expectedBuf = Buffer.from(expectedHash, 'hex');
  if (actualBuf.length === 0 || actualBuf.length !== expectedBuf.length) {
    return false;
  }
  return timingSafeEqual(actualBuf, expectedBuf);
}

export async function readGuestCookie(): Promise<string | null> {
  const cookieStore = await cookies();
  const value = cookieStore.get(CHAT_COOKIE_NAME)?.value?.trim();
  if (!value || value.length < 24 || value.length > 128) {
    return null;
  }
  return value;
}

export function getGuestCookieOptions(maxAge = CHAT_COOKIE_MAX_AGE_SECONDS) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge,
  };
}

export function setGuestCookie(response: NextResponse, token: string): void {
  response.cookies.set(CHAT_COOKIE_NAME, token, getGuestCookieOptions());
}

export function clearGuestCookie(response: NextResponse): void {
  response.cookies.set(CHAT_COOKIE_NAME, '', getGuestCookieOptions(0));
}
