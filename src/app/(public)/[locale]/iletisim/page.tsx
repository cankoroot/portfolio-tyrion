import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowUpRight, Clock, Mail, MapPin } from 'lucide-react';
import { ChatWidget } from '@/components/chat/ChatWidget';
import { ContactChannelTabs } from '@/components/contact/ContactChannelTabs';
import { ContactForm } from '@/components/contact/ContactForm';
import { ContactSocialBand } from '@/components/contact/ContactSocialBand';
import { SkillsMatrix } from '@/components/contact/SkillsMatrix';
import { HardwareModule } from '@/components/ui/hardware-module';
import { SectionHeader } from '@/components/ui/section-header';
import { isValidLocale, mergeDictionary } from '@/lib/i18n';
import { getSiteConfig } from '@/lib/repositories';
import { buildPageMetadata } from '@/lib/seo';
import { SITE_CONFIG } from '@/lib/site-config';
import { safeExternalUrl } from '@/lib/utils';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const siteConfig = await getSiteConfig();
  const dict = mergeDictionary(locale, siteConfig.copyOverrides).contact;
  return buildPageMetadata({
    locale,
    path: '/iletisim',
    title: dict.title,
    description: dict.description,
  });
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const siteConfig = await getSiteConfig();
  const dict = mergeDictionary(locale, siteConfig.copyOverrides).contact;
  const socialLinks = [
    { label: 'GitHub', url: safeExternalUrl(SITE_CONFIG.social.github) },
    { label: 'LinkedIn', url: safeExternalUrl(SITE_CONFIG.social.linkedin) },
  ].filter((item): item is { label: string; url: string } => Boolean(item.url));

  const classicFormLayout = (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-8">
        <ContactForm locale={locale} />
      </div>

      <aside className="lg:col-span-4">
        <HardwareModule tone="chassis" className="space-y-5 p-6">
          <p className="font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
            {locale === 'tr' ? 'DOĞRUDAN ALTERNATİF KANAL' : 'DIRECT ALTERNATIVE'}
          </p>
          <p className="text-xs leading-relaxed text-[#8a8984]">
            {locale === 'tr'
              ? 'Form veya canlı sohbet üzerinden veri aktarımına rıza vermek istemiyorsanız doğrudan e-posta veya sosyal bağlantılar üzerinden ulaşabilirsiniz.'
              : 'If you prefer not to use live chat or the contact form, feel free to write directly or connect via social links.'}
          </p>

          <div className="space-y-3 border-t border-[#f0ede6]/10 pt-4 text-sm">
            <a
              href={`mailto:${SITE_CONFIG.email}`}
              className="flex items-center gap-2.5 text-[#f0ede6] transition-colors hover:text-[#ff4d00]"
            >
              <Mail className="h-4 w-4 text-[#ff4d00]" />
              <span className="font-mono text-xs">{SITE_CONFIG.email}</span>
            </a>
            <div className="flex items-center gap-2.5 text-[#8a8984]">
              <MapPin className="h-4 w-4 text-[#8a8984]" />
              <span className="font-mono text-xs">{SITE_CONFIG.location}</span>
            </div>
            <div className="flex items-center gap-2.5 text-[#8a8984]">
              <Clock className="h-4 w-4 text-[#8a8984]" />
              <span className="font-mono text-xs">{dict.responseTimeValue}</span>
            </div>
          </div>

          <div className="border-t border-[#f0ede6]/10 pt-4">
            <ul className="space-y-2">
              {socialLinks.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between rounded-[2px] border border-[#f0ede6]/12 bg-[#0a0b0c] px-3 py-2 font-mono text-xs text-[#f0ede6] transition-colors hover:border-[#ff4d00] hover:text-[#ff4d00]"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#8a8984] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#ff4d00]" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </HardwareModule>
      </aside>
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl space-y-24 px-4 pb-28 pt-24 sm:px-6 sm:pt-28">
      {/* Primary Stage: Full-Width Gemini-Style Direct Human Live Chat */}
      <section className="min-h-[78vh]">
        <ContactChannelTabs
          locale={locale}
          chatSlot={<ChatWidget locale={locale} />}
          formSlot={classicFormLayout}
        />
      </section>

      {/* Secondary: Technical Skills Matrix */}
      <section className="space-y-8 border-t border-[#f0ede6]/12 pt-16">
        <SectionHeader
          index="05 //"
          title={locale === 'tr' ? 'Teknik Yetenek Matrisi' : 'Technical Skills Matrix'}
          description={
            locale === 'tr'
              ? 'Full-Stack Web, Sistem Mimarisi ve Mobil Uygulama Geliştirme ekseninde aktif olarak üretimde kullandığım teknoloji ve pratikler.'
              : 'Core technologies and practices actively used in production across Full-Stack Web, Systems Architecture, and Mobile Engineering.'
          }
          className="border-b-0 pb-0"
        />
        <SkillsMatrix locale={locale} />
      </section>

      {/* Direct Channels & Social Band */}
      <ContactSocialBand locale={locale} />
    </div>
  );
}
