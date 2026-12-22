import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AnalyticsTracker } from '@/components/analytics/AnalyticsTracker';
import { CustomCursor } from '@/components/animations/CustomCursor';
import { LenisProvider } from '@/components/animations/LenisProvider';
import { MotionProvider } from '@/components/animations/MotionProvider';
import { RouteTransitionOverlay } from '@/components/animations/RouteTransitionOverlay';
import { CommandPalette } from '@/components/layout/CommandPalette';
import { Footer } from '@/components/layout/Footer';
import { LocaleHtmlSync } from '@/components/layout/LocaleHtmlSync';
import { Navbar } from '@/components/layout/Navbar';
import { getDictionary, isValidLocale, LOCALES } from '@/lib/i18n';
import { getSearchIndex } from '@/lib/repositories';
import { SITE_CONFIG } from '@/lib/site-config';

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    return {};
  }
  const dict = getDictionary(locale);

  return {
    title: {
      default: dict.meta.siteTitle,
      template: `%s | ${SITE_CONFIG.handle}`,
    },
    description: dict.meta.siteDescription,
    alternates: {
      canonical: `/${locale}`,
      languages: {
        tr: '/tr',
        en: '/en',
      },
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);
  const searchIndex = await getSearchIndex(locale);

  return (
    <LenisProvider>
      <MotionProvider>
        <LocaleHtmlSync locale={locale} />
        <AnalyticsTracker />
        <RouteTransitionOverlay />
        <CustomCursor locale={locale} />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-[2px] focus:bg-[#ff4d00] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-semibold focus:text-[#0a0b0c] focus:uppercase"
        >
          {dict.nav.skipToContent}
        </a>
        <Navbar locale={locale} />
        <CommandPalette locale={locale} items={searchIndex} />
        <div className="relative z-10 flex min-h-screen flex-col">
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer locale={locale} />
        </div>
      </MotionProvider>
    </LenisProvider>
  );
}
