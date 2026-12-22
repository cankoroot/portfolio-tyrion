import { NextResponse, type NextRequest } from 'next/server';
import { DEFAULT_LOCALE, LOCALES } from '@/lib/i18n';

const PUBLIC_FILE_PATTERN = /\.(?:[a-z0-9]{1,8})$/i;

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const lowerPathname = pathname.toLowerCase();

  // Skip Next.js internals and API routes
  if (pathname.startsWith('/_next') || pathname.startsWith('/api')) {
    return NextResponse.next();
  }

  // Isolate /admin (including static-looking subpaths like /admin/*.json)
  // BEFORE PUBLIC_FILE_PATTERN so future auth checks cannot be bypassed.
  // Future Supabase Auth session verification hook goes here before NextResponse.next().
  if (lowerPathname === '/admin' || lowerPathname.startsWith('/admin/')) {
    const response = NextResponse.next();
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    return response;
  }

  // Skip root metadata files and public static assets
  if (
    pathname === '/favicon.ico' ||
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml' ||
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
  // Reject protocol-relative (//), backslash (\), control chars, and dot-segments.
  const targetUrl = request.nextUrl.clone();
  const isSuspiciousPath =
    pathname.startsWith('//') ||
    pathname.includes('\\') ||
    /[\u0000-\u001f\u007f]/.test(pathname) ||
    pathname.split('/').some((seg) => seg === '..');

  if (pathname === '/' || isSuspiciousPath) {
    targetUrl.pathname = `/${DEFAULT_LOCALE}`;
    if (isSuspiciousPath) {
      targetUrl.search = '';
    }
  } else {
    targetUrl.pathname = `/${DEFAULT_LOCALE}${pathname.startsWith('/') ? pathname : `/${pathname}`}`;
  }

  if (targetUrl.origin !== request.nextUrl.origin) {
    return NextResponse.redirect(
      new URL(`/${DEFAULT_LOCALE}`, request.nextUrl.origin)
    );
  }

  return NextResponse.redirect(targetUrl);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
