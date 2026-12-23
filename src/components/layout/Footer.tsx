import Link from 'next/link';
import { ArrowUpRight, Mail } from 'lucide-react';
import { getDictionary, localizeHref } from '@/lib/i18n';
import { getSiteNow } from '@/lib/repositories';
import { SITE_CONFIG } from '@/lib/site-config';
import { safeExternalUrl } from '@/lib/utils';
import type { Locale } from '@/types/content';
import { FooterShortcutsTrigger } from './FooterShortcutsTrigger';
import { StatusBar } from './StatusBar';

export async function Footer({ locale }: { locale: Locale }) {
  const [dict, siteNow] = await Promise.all([
    Promise.resolve(getDictionary(locale)),
    getSiteNow(),
  ]);
  const year = new Date().getFullYear();

  const githubUrl = safeExternalUrl(SITE_CONFIG.social.github);
  const linkedinUrl = safeExternalUrl(SITE_CONFIG.social.linkedin);
  const xUrl = safeExternalUrl(SITE_CONFIG.social.x);

  const navLinks = [
    { href: localizeHref(locale, '/projeler'), label: dict.nav.projects },
    { href: localizeHref(locale, '/blog'), label: dict.nav.blog },
    { href: localizeHref(locale, '/gunluk'), label: dict.nav.changelog },
    { href: localizeHref(locale, '/cv'), label: dict.nav.cv },
    { href: localizeHref(locale, '/iletisim'), label: dict.nav.contact },
  ];

  return (
    <footer className="no-print relative z-10 border-t border-[#f0ede6]/14 bg-[#0a0b0c]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid divide-y divide-[#f0ede6]/10 md:grid-cols-12 md:divide-x md:divide-y-0">
          <div className="py-10 md:col-span-6 md:pr-10">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.16em] text-[#ff4d00] uppercase">
              <span className="h-1.5 w-1.5 bg-[#ff4d00]" />
              <span>{SITE_CONFIG.name}</span>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#8a8984]">
              {SITE_CONFIG.tagline[locale]}
            </p>
            <p className="mt-6 font-mono text-[10px] tracking-[0.12em] text-[#8a8984] uppercase">
              {locale === 'tr'
                ? 'İZLEME ÇEREZİ YOK · YALNIZCA ZORUNLU SOHBET OTURUM ÇEREZİ · YEREL FONT'
                : 'NO TRACKING COOKIES · ESSENTIAL CHAT SESSION ONLY · SELF-HOSTED FONTS'}
            </p>
          </div>

          <div className="py-10 md:col-span-3 md:px-8">
            <h3 className="font-mono text-[10px] tracking-[0.18em] text-[#8a8984] uppercase">
              {dict.footer.navigationTitle}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {navLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-[#f0ede6]/85 transition-colors hover:text-[#ff4d00]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="py-10 md:col-span-3 md:pl-8">
            <h3 className="font-mono text-[10px] tracking-[0.18em] text-[#8a8984] uppercase">
              {dict.footer.socialTitle}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="inline-flex items-center gap-2 text-[#f0ede6]/85 transition-colors hover:text-[#ff4d00]"
                >
                  <Mail className="h-3.5 w-3.5 text-[#ff4d00]" />
                  <span className="font-mono text-xs">{SITE_CONFIG.email}</span>
                </a>
              </li>
              {githubUrl ? (
                <li>
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-[#f0ede6]/85 transition-colors hover:text-[#ff4d00]"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#8a8984]" />
                    <span>GitHub</span>
                  </a>
                </li>
              ) : null}
              {linkedinUrl ? (
                <li>
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-[#f0ede6]/85 transition-colors hover:text-[#ff4d00]"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#8a8984]" />
                    <span>LinkedIn</span>
                  </a>
                </li>
              ) : null}
              {xUrl ? (
                <li>
                  <a
                    href={xUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-[#f0ede6]/85 transition-colors hover:text-[#ff4d00]"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#8a8984]" />
                    <span>X / @{SITE_CONFIG.handle}</span>
                  </a>
                </li>
              ) : null}
            </ul>
          </div>
        </div>

        {/* Monumental hardware wordmark */}
        <div className="overflow-hidden border-t border-[#f0ede6]/10 py-6">
          <p
            aria-hidden="true"
            className="font-display select-none text-[clamp(3.2rem,13vw,11rem)] font-bold leading-[0.86] tracking-[-0.045em] text-[#f0ede6]/92"
          >
            {SITE_CONFIG.handle}
            <span className="text-[#ff4d00]">.</span>
          </p>
        </div>

        <div className="flex flex-col gap-3 border-t border-[#f0ede6]/10 py-5 font-mono text-[11px] text-[#8a8984] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {SITE_CONFIG.name} — {dict.footer.rights}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <StatusBar locale={locale} statusMode={siteNow?.statusMode} />
            <FooterShortcutsTrigger label={dict.shortcuts.title} />
            <Link
              href={localizeHref(locale, '/gizlilik')}
              className="text-[#f0ede6]/80 transition-colors hover:text-[#ff4d00]"
            >
              {dict.footer.legalLink}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
