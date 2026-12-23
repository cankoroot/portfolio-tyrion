import { SITE_CONFIG } from '@/lib/site-config';
import type { Locale } from '@/types/content';

export interface CvExperienceItem {
  period: string;
  role: string;
  org: string;
  summary: string;
  highlights: string[];
}

export interface CvSkillGroup {
  label: string;
  items: string[];
}

export interface CvEducationItem {
  period: string;
  title: string;
  institution: string;
  note: string;
}

export interface CvDocument {
  summary: string;
  location: string;
  email: string;
  github: string;
  linkedin: string;
  experience: CvExperienceItem[];
  skills: CvSkillGroup[];
  education: CvEducationItem[];
}

export const CV_DATA: Record<Locale, CvDocument> = {
  tr: {
    summary:
      'İstanbul merkezli bağımsız yazılım mühendisi. Yüksek güvenilirlikli PostgreSQL veri modelleri, TypeScript / Next.js web sistemleri, çevrimdışı öncelikli Flutter / React Native mobil uygulamalar ve performans odaklı gerçek zamanlı WebGL arayüzleri geliştiriyorum.',
    location: SITE_CONFIG.location,
    email: SITE_CONFIG.email,
    github: SITE_CONFIG.social.github,
    linkedin: SITE_CONFIG.social.linkedin,
    experience: [
      {
        period: '2024 — Günümüz',
        role: 'Bağımsız Yazılım Mühendisi & Sistem Mimarı',
        org: 'cankoroot Studio',
        summary:
          'B2B veri panelleri, olay tabanlı arka uç servisleri ve çapraz platform mobil ürünlerin uçtan uca tasarımı ve üretimi.',
        highlights: [
          'SentinelMQ: PostgreSQL SKIP LOCKED tabanlı, HMAC imzalı webhook kuyruğu (%99.94 başarı oranı, 14 ms claim).',
          'AetherSync: pgvector ve tsvector hibrit arama hattıyla tek veritabanında 290 ms p95 teknik doküman triyajı.',
          'CARBON // 01: Kalıcı WebGL sahnesi, çerezsiz toplu analitik ve Supabase Auth destekli canlı iletişim konsolu.',
        ],
      },
      {
        period: '2022 — 2024',
        role: 'Kıdemli Full-Stack Mühendis',
        org: 'Kuzey Dijital Sistemler',
        summary:
          'Çok kiracılı gözlemlenebilirlik platformunun Next.js App Router göçü ve sorgu katmanı yeniden tasarımı.',
        highlights: [
          'Kaplayıcı bileşik indeksler ve 1 dakikalık özet tablolarıyla p95 okuma gecikmesinde %60 düşüş (18 ms).',
          'Kayan pencere uyarı bastırma katmanıyla gereksiz SLO bildirimlerinde %61 azalma.',
          'RLS politikaları ve katı şema doğrulama ile kiracılar arası sıfır veri sızıntısı.',
        ],
      },
      {
        period: '2020 — 2022',
        role: 'Yazılım Geliştirici (Mobil & API)',
        org: 'Vela Teknoloji',
        summary:
          'Saha operasyon ekipleri için çevrimdışı öncelikli mobil uygulama ve delta eşitleme protokolü.',
        highlights: [
          'Flutter + yerel SQLite outbox kuyruğuyla 340+ aktif saha cihazında sıfır veri kaybı.',
          'Alan bazlı sürüm kontrolü sayesinde çakışma oranını %0.2 altına indirme.',
          'Paylaşılan OpenAPI sözleşmesiyle mobil ve web istemciler arasında deterministik entegrasyon.',
        ],
      },
    ],
    skills: [
      {
        label: 'Web & Arayüz',
        items: ['TypeScript', 'Next.js (App Router)', 'React 19', 'Tailwind CSS', 'Three.js / R3F', 'GLSL'],
      },
      {
        label: 'Arka Uç & Veri',
        items: ['PostgreSQL', 'Prisma ORM', 'Node.js', 'Redis', 'REST / SSE', 'RLS & Güvenlik'],
      },
      {
        label: 'Mobil',
        items: ['Flutter', 'Dart', 'React Native', 'Offline-First Sync', 'SQLite'],
      },
      {
        label: 'Altyapı & Araçlar',
        items: ['Docker', 'Linux', 'GitHub Actions', 'OpenTelemetry', 'Vercel / Supabase'],
      },
    ],
    education: [
      {
        period: 'Lisans',
        title: 'Bilgisayar / Yazılım Mühendisliği',
        institution: 'Doğrulanmış kurum bilgisi eklenecek (şablon)',
        note: 'Dağıtık sistemler, veritabanı iç mekanikleri ve insan-bilgisayar etkileşimi odağı.',
      },
      {
        period: 'Sürekli Eğitim',
        title: 'Sertifika & Teknik Yayınlar',
        institution: 'cankoroot Engineering Archive',
        note: 'Güncel resmi sertifika bağlantıları gerektiğinde bu alana eklenir.',
      },
    ],
  },
  en: {
    summary:
      'Independent software engineer based in Istanbul. I design and build reliable PostgreSQL data models, TypeScript / Next.js web platforms, offline-first Flutter / React Native mobile apps, and performance-conscious real-time WebGL interfaces.',
    location: SITE_CONFIG.location,
    email: SITE_CONFIG.email,
    github: SITE_CONFIG.social.github,
    linkedin: SITE_CONFIG.social.linkedin,
    experience: [
      {
        period: '2024 — Present',
        role: 'Independent Software Engineer & Systems Architect',
        org: 'cankoroot Studio',
        summary:
          'End-to-end delivery of B2B operational dashboards, event-driven backends, and cross-platform mobile software.',
        highlights: [
          'SentinelMQ: PostgreSQL SKIP LOCKED HMAC-signed webhook queue (99.94% delivery rate, 14 ms claim).',
          'AetherSync: Hybrid pgvector + tsvector retrieval pipeline serving grounded triage inside one database (290 ms p95).',
          'CARBON // 01: Persistent WebGL stage, cookieless aggregate analytics, and Supabase Auth live chat console.',
        ],
      },
      {
        period: '2022 — 2024',
        role: 'Senior Full-Stack Engineer',
        org: 'Kuzey Digital Systems',
        summary:
          'Led the Next.js App Router migration and query-path redesign for a multi-tenant observability suite.',
        highlights: [
          'Cut p95 dashboard read latency by 60% (18 ms) via covering composite indexes and 1-minute rollup tables.',
          'Reduced noisy SLO alerts by 61% through Redis sliding-window deduplication.',
          'Enforced tenant isolation with Row Level Security and strict runtime schema validation.',
        ],
      },
      {
        period: '2020 — 2022',
        role: 'Software Developer (Mobile & API)',
        org: 'Vela Technology',
        summary:
          'Built an offline-first field operations app and deterministic delta-sync backend contract.',
        highlights: [
          'Achieved zero data loss across 340+ field units using Flutter and a local SQLite outbox queue.',
          'Kept conflict rates below 0.2% via field-level revision reconciliation.',
          'Unified mobile and web companion clients under a single OpenAPI specification.',
        ],
      },
    ],
    skills: [
      {
        label: 'Web & UI',
        items: ['TypeScript', 'Next.js (App Router)', 'React 19', 'Tailwind CSS', 'Three.js / R3F', 'GLSL'],
      },
      {
        label: 'Backend & Data',
        items: ['PostgreSQL', 'Prisma ORM', 'Node.js', 'Redis', 'REST / SSE', 'RLS & Security'],
      },
      {
        label: 'Mobile',
        items: ['Flutter', 'Dart', 'React Native', 'Offline-First Sync', 'SQLite'],
      },
      {
        label: 'Infra & Tooling',
        items: ['Docker', 'Linux', 'GitHub Actions', 'OpenTelemetry', 'Vercel / Supabase'],
      },
    ],
    education: [
      {
        period: 'B.Sc.',
        title: 'Computer / Software Engineering',
        institution: 'Verified institution placeholder',
        note: 'Focused on distributed systems, database internals, and human-computer interaction.',
      },
      {
        period: 'Continuous',
        title: 'Certifications & Technical Writing',
        institution: 'cankoroot Engineering Archive',
        note: 'Official verification links can be appended to this public edition when published.',
      },
    ],
  },
};
