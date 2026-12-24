import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import {
  getConfiguredAdminEmail,
  isAdminEmailAuthorized,
} from '@/lib/admin-auth';
import { resolvePublicOrigin } from '@/lib/request-origin';
import {
  getPublicSupabaseKey,
  getValidSupabaseUrl,
} from '@/lib/supabase/server';

const CONTROL_CHAR_PATTERN = /[\u0000-\u001f\u007f]/;

function sanitizeAdminNextPath(rawNext: string | null, origin: string): string {
  if (!rawNext) return '/admin';
  const trimmed = rawNext.trim();
  if (
    !trimmed.startsWith('/') ||
    trimmed.startsWith('//') ||
    trimmed.includes('\\') ||
    trimmed.includes('..') ||
    /%2f|%5c/i.test(trimmed) ||
    CONTROL_CHAR_PATTERN.test(trimmed)
  ) {
    return '/admin';
  }

  try {
    const parsed = new URL(trimmed, origin);
    const lowerPath = parsed.pathname.toLowerCase();
    if (
      parsed.origin !== origin ||
      (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') ||
      (lowerPath !== '/admin' && !lowerPath.startsWith('/admin/')) ||
      lowerPath === '/admin/login' ||
      lowerPath.startsWith('/admin/login/')
    ) {
      return '/admin';
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return '/admin';
  }
}

function applyPrivateHeaders(response: NextResponse): NextResponse {
  response.headers.set('Cache-Control', 'no-store');
  response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  return response;
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const origin = resolvePublicOrigin(request);
  const code = searchParams.get('code');
  const nextPath = sanitizeAdminNextPath(searchParams.get('next'), origin);

  const url = getValidSupabaseUrl();
  const key = getPublicSupabaseKey();
  const adminEmail = getConfiguredAdminEmail();

  if (
    !url ||
    !key ||
    !adminEmail ||
    !code ||
    code.length > 512 ||
    CONTROL_CHAR_PATTERN.test(code)
  ) {
    return applyPrivateHeaders(
      NextResponse.redirect(new URL('/admin/login?error=auth_failed', origin))
    );
  }

  const cookieMap = new Map<string, string>();
  for (const cookie of request.cookies.getAll()) {
    cookieMap.set(cookie.name, cookie.value);
  }

  const pendingCookies: Array<{
    name: string;
    value: string;
    options: Parameters<NextResponse['cookies']['set']>[2];
  }> = [];

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return Array.from(cookieMap.entries(), ([name, value]) => ({
          name,
          value,
        }));
      },
      setAll(cookiesToSet) {
        for (const { name, value, options } of cookiesToSet) {
          const isExpired =
            options?.expires !== undefined &&
            new Date(options.expires).getTime() <= Date.now();
          if (!value || options?.maxAge === 0 || isExpired) {
            cookieMap.delete(name);
          } else {
            cookieMap.set(name, value);
          }
        }
        pendingCookies.push(...cookiesToSet);
      },
    },
  });

  const applyCookies = (target: NextResponse) => {
    for (const { name, value, options } of pendingCookies) {
      target.cookies.set(name, value, options);
    }
    return target;
  };

  try {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (error || !data?.session) {
      return applyPrivateHeaders(
        applyCookies(
          NextResponse.redirect(new URL('/admin/login?error=auth_failed', origin))
        )
      );
    }

    const { data: userData, error: userError } = await supabase.auth.getUser();
    const user = userData?.user;
    if (userError || !user || !isAdminEmailAuthorized(user)) {
      await supabase.auth.signOut();
      return applyPrivateHeaders(
        applyCookies(
          NextResponse.redirect(
            new URL('/admin/login?error=unauthorized', origin)
          )
        )
      );
    }

    return applyPrivateHeaders(
      applyCookies(NextResponse.redirect(new URL(nextPath, origin)))
    );
  } catch {
    return applyPrivateHeaders(
      applyCookies(
        NextResponse.redirect(new URL('/admin/login?error=auth_failed', origin))
      )
    );
  }
}
