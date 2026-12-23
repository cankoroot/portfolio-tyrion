import { safeExternalUrl } from '@/lib/utils';
import type { Locale } from '@/types/content';

const DEFAULT_SITE_URL = 'https://cankoroot.dev';

export const SITE_CONFIG = {
  name: 'Burak "cankoroot" Yaldız',
  shortName: 'Burak Yaldız',
  handle: 'cankoroot',
  email: 'iletisim@cankoroot.dev',
  location: 'Adana / Sakarya, TR',
  policyVersion: 'v1.0-2026-12',
  siteUrl: safeExternalUrl(process.env.NEXT_PUBLIC_SITE_URL) ?? DEFAULT_SITE_URL,
  social: {
    github: 'https://github.com/cankoroot',
    linkedin: 'https://www.linkedin.com/in/burak-can-yald%C4%B1z-0b6182295/',
    x: 'https://x.com/cankoroot',
  },
  role: {
    tr: 'Full Stack Developer & Mobile Developer',
    en: 'Full Stack Developer & Mobile Developer',
  } satisfies Record<Locale, string>,
  tagline: {
    tr: 'Sade arayüzler, öngörülebilir dağıtık sistemler ve uzun ömürlü yazılım mimarileri tasarlıyorum.',
    en: 'Designing restrained interfaces, predictable distributed systems, and durable software architectures.',
  } satisfies Record<Locale, string>,
  bio: {
    tr: 'Adana / Sakarya merkezli Full Stack Developer & Mobile Developer olarak Sakarya Uygulamalı Bilimler Üniversitesi’nde Ön-Yüz Yazılım Geliştirme (Ön Lisans, beklenen mezuniyet: Haziran 2027) eğitimi alıyorum. React, Next.js, TypeScript, Flutter/Dart, Python, PostgreSQL/Prisma ve RESTful API’ler üzerinde hızlı, bakımı kolay ve ölçülebilir ürünler geliştiriyorum.',
    en: 'Full Stack Developer & Mobile Developer based in Adana / Sakarya, studying Front-End Software Development (Associate Degree, expected graduation: June 2027) at Sakarya University of Applied Sciences. I build fast, maintainable, and measurable products across React, Next.js, TypeScript, Flutter/Dart, Python, PostgreSQL/Prisma, and RESTful APIs.',
  } satisfies Record<Locale, string>,
  availability: {
    tr: 'Seçili mimari danışmanlık ve ürün geliştirme iş birliklerine açık.',
    en: 'Open to select architecture advisory and product engineering engagements.',
  } satisfies Record<Locale, string>,
} as const;
