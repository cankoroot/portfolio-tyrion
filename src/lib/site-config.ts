import { safeExternalUrl } from '@/lib/utils';
import type { Locale } from '@/types/content';

const DEFAULT_SITE_URL = 'https://cankoroot.dev';

export const SITE_CONFIG = {
  name: 'Burak "cankoroot" Yaldız',
  shortName: 'Burak Yaldız',
  handle: 'cankoroot',
  email: 'iletisim@cankoroot.dev',
  location: 'İstanbul, TR',
  policyVersion: 'v1.0-2026-12',
  siteUrl: safeExternalUrl(process.env.NEXT_PUBLIC_SITE_URL) ?? DEFAULT_SITE_URL,
  social: {
    github: 'https://github.com/cankoroot',
    linkedin: 'https://linkedin.com/in/cankoroot',
    x: 'https://x.com/cankoroot',
  },
  role: {
    tr: 'Yazılım Mühendisi — Sistem Mimarisi, Web & Mobil',
    en: 'Software Engineer — Systems Architecture, Web & Mobile',
  } satisfies Record<Locale, string>,
  tagline: {
    tr: 'Sade arayüzler, öngörülebilir dağıtık sistemler ve uzun ömürlü yazılım mimarileri tasarlıyorum.',
    en: 'Designing restrained interfaces, predictable distributed systems, and durable software architectures.',
  } satisfies Record<Locale, string>,
  bio: {
    tr: 'İstanbul merkezli bağımsız yazılım mühendisiyim. Full-stack web uygulamaları, PostgreSQL veri modelleri, olay tabanlı arka uç servisleri ve çapraz platform mobil ürünler üzerinde çalışıyorum. Odak noktam; gereksiz karmaşıklıktan arındırılmış, ölçülebilir ve bakımı kolay sistemler kurmak.',
    en: 'Independent software engineer based in Istanbul. I work across full-stack web applications, PostgreSQL data models, event-driven backends, and cross-platform mobile products. My focus is building measurable, maintainable systems free of accidental complexity.',
  } satisfies Record<Locale, string>,
  availability: {
    tr: 'Seçili mimari danışmanlık ve ürün geliştirme iş birliklerine açık.',
    en: 'Open to select architecture advisory and product engineering engagements.',
  } satisfies Record<Locale, string>,
} as const;
