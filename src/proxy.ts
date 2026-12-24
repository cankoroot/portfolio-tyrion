import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { DEFAULT_LOCALE, LOCALES } from '@/lib/i18n';
import { resolvePublicOrigin } from '@/lib/request-origin';

const PUBLIC_FILE_PATTERN = /\.(?:[a-z0-9]{1,8})$/i;

function isUsableKey(value: string | undefined): value is string {
  if (!value) return false;
  const trimmed = value.trim();
  if (trimmed.length < 20) return false;
  if (trimmed.includes('...') || trimmed.includes('***') || trimmed.includes('<')) {
    return false;
  }
  return true;
}

function getProxySupabaseConfig(): {
  url: string;
  key: string;
  adminEmail: string;
} | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  const publishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  const key = isUsableKey(anon)
    ? anon
    : isUsableKey(publishable)
      ? publishable
      : null;
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

  if (
    !url ||
    url.includes('<project-ref>') ||
    !/^https?:\/\//i.test(url) ||
    !key ||
    !adminEmail ||
    !adminEmail.includes('@')
  ) {
    return null;
  }
  return { url, key, adminEmail };
}

function applyPrivateHeaders(response: NextResponse): NextResponse {
  response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  response.headers.set('Cache-Control', 'no-store');
  return response;
}

function copyCookies(source: NextResponse, target: NextResponse): void {
  for (const cookie of source.cookies.getAll()) {
    target.cookies.set(cookie);
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const lowerPathname = pathname.toLowerCase();

  // Skip Next.js internals and API routes
  if (pathname.startsWith('/_next') || pathname.startsWith('/api')) {
    return NextResponse.next();
  }

  // Exempt /auth/* (OAuth callback) from locale redirect
  if (lowerPathname === '/auth' || lowerPathname.startsWith('/auth/')) {
    return applyPrivateHeaders(NextResponse.next());
  }

  // Isolate /admin BEFORE PUBLIC_FILE_PATTERN so static-looking subpaths cannot bypass auth
  if (lowerPathname === '/admin' || lowerPathname.startsWith('/admin/')) {
    if (lowerPathname === '/admin/login') {
      return applyPrivateHeaders(NextResponse.next());
    }

    const cfg = getProxySupabaseConfig();
    if (!cfg) {
      const publicOrigin = resolvePublicOrigin(request);
      const lockedUrl = new URL('/admin/login?error=unauthorized', publicOrigin);
      return applyPrivateHeaders(NextResponse.redirect(lockedUrl));
    }

    let response = NextResponse.next({ request });
    const supabase = createServerClient(cfg.url, cfg.key, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
        },
      },
    });

    let user: Awaited<ReturnType<typeof supabase.auth.getUser>>['data']['user'] = null;
    let authError: unknown = null;
    try {
      const result = await supabase.auth.getUser();
      user = result.data?.user ?? null;
      authError = result.error ?? null;
    } catch (err) {
      authError = err;
    }

    const userEmail = user?.email?.trim().toLowerCase() ?? '';
    const isAuthorized = Boolean(
      !authError &&
        user &&
        (user.app_metadata?.role === 'admin' ||
          (userEmail === cfg.adminEmail && Boolean(user.email_confirmed_at)))
    );

    if (!isAuthorized) {
      if (user) {
        try {
          await supabase.auth.signOut();
        } catch {
          // Proceed with fail-closed redirect even if upstream signOut fails.
        }
      }
      const errCode = !user && authError ? 'auth_failed' : 'unauthorized';
      const publicOrigin = resolvePublicOrigin(request);
      const loginUrl = new URL(`/admin/login?error=${errCode}`, publicOrigin);
      const redirectResponse = NextResponse.redirect(loginUrl);
      copyCookies(response, redirectResponse);
      return applyPrivateHeaders(redirectResponse);
    }

    return applyPrivateHeaders(response);
  }

  // Skip root metadata files and public static assets
  if (
    pathname === '/favicon.ico' ||
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml' ||
    pathname === '/rss.xml' ||
    pathname === '/manifest.webmanifest' ||
    PUBLIC_FILE_PATTERN.test(pathname)
  ) {
    return NextResponse.next();
  }

  // Already localized path
  const hasLocalePrefix = LOCALES.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)
  );
  if (hasLocalePrefix) {
    return NextResponse.next();
  }

  // Same-origin redirect preserving safe query string to default locale (/tr).
  const publicOrigin = resolvePublicOrigin(request);
  const isSuspiciousPath =
    pathname.startsWith('//') ||
    pathname.includes('\\') ||
    /[\u0000-\u001f\u007f]/.test(pathname) ||
    pathname.split('/').some((seg) => seg === '..');

  const localizedPathname =
    pathname === '/' || isSuspiciousPath
      ? `/${DEFAULT_LOCALE}`
      : `/${DEFAULT_LOCALE}${pathname.startsWith('/') ? pathname : `/${pathname}`}`;

  const targetUrl = new URL(localizedPathname, publicOrigin);
  if (!isSuspiciousPath && request.nextUrl.search) {
    targetUrl.search = request.nextUrl.search;
  }

  if (targetUrl.origin !== publicOrigin) {
    return NextResponse.redirect(new URL(`/${DEFAULT_LOCALE}`, publicOrigin));
  }

  return NextResponse.redirect(targetUrl);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
