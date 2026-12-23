import { SITE_CONFIG } from '@/lib/site-config';
import type { Locale } from '@/types/content';

export interface CvExperienceItem {
  period: string;
  role: string;
  org: string;
  summary: string;
  highlights: string[];
  tags?: string[];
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

export interface CvLanguageItem {
  name: string;
  level: string;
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
  languages: CvLanguageItem[];
}

export const CV_DATA: Record<Locale, CvDocument> = {
  tr: {
    summary:
      'Adana / Sakarya’da ikamet eden, Sakarya Uygulamalı Bilimler Üniversitesi Ön-Yüz Yazılım Geliştirme (Ön Lisans, beklenen mezuniyet: Haziran 2027) öğrencisi ve Full Stack Developer & Mobile Developer. React, Next.js, TypeScript, Flutter/Dart, Python, PostgreSQL/Prisma ve RESTful API’ler ile çevik süreçlerde kullanıcı odaklı ürünler geliştiriyorum.',
    location: SITE_CONFIG.location,
    email: SITE_CONFIG.email,
    github: SITE_CONFIG.social.github,
    linkedin: SITE_CONFIG.social.linkedin,
    experience: [
      {
        period: 'Temmuz 2026 – Ağustos 2026',
        role: 'Yazılım Stajyeri (Yaz Stajı)',
        org: 'Reopiya',
        summary:
          'Şirket bünyesindeki "ERP-Lite" projesinin tüm ön yüz mimarisinin sıfırdan, tek başına üstlenilmesi ve teslimi.',
        highlights: [
          '"ERP-Lite" projesinin tüm frontend mimarisini bağımsız olarak tasarlayıp geliştirdim.',
          '4 haftalık çevik Sprint döngüsünde termin süresine uygun şekilde eksiksiz teslim ettim.',
        ],
        tags: ['Bağımsız Proje Yönetimi', 'ERP Arayüzü'],
      },
      {
        period: 'Haziran 2026 – Temmuz 2026',
        role: 'Yazılım Stajyeri',
        org: 'Software Persona',
        summary:
          'Farklı konseptlerdeki 4 MVP projesinin ön yüz geliştirmesinde aktif görev ve hızlı prototipleme.',
        highlights: [
          '4 farklı MVP (Minimum Viable Product) projesinin ön yüz geliştirme süreçlerinde aktif rol aldım.',
          'Hızlı prototipleme ve kullanıcıya hazır ürün teslimi konularında uygulamalı deneyim kazandım.',
        ],
        tags: ['Referans Mektuplu', 'Sertifikalı Geliştirici'],
      },
      {
        period: 'Ekim 2025',
        role: 'Vice Captain (Takım 316+1)',
        org: 'NASA Space Apps Hackathon',
        summary:
          'Yerel etkinlikte (Local Event) takım koordinasyonu, fikir üretimi ve zaman baskısı altında kriz yönetimi.',
        highlights: [
          "Takım 316+1'in başkan yardımcısı olarak ekip operasyonlarını ve iş bölümünü koordine ettim.",
          'Sıkı zaman baskısı altında problem çözme, fikir üretme ve kriz yönetimi süreçlerine liderlik ettim.',
        ],
        tags: ['Liderlik & Takım Çalışması', 'Katılım Sertifikalı'],
      },
    ],
    skills: [
      {
        label: 'Web & Frontend',
        items: [
          'HTML5 & CSS3',
          'JavaScript (ES6+)',
          'TypeScript',
          'React.js / React 19',
          'Next.js (App Router)',
          'Tailwind CSS / Bootstrap',
          'Responsive Tasarım',
          'Three.js / R3F / GLSL',
        ],
      },
      {
        label: 'Backend & Veri',
        items: [
          'Node.js',
          'Python',
          'PostgreSQL & RLS',
          'Prisma ORM',
          'RESTful API Entegrasyonu',
          'Redis / SSE',
        ],
      },
      {
        label: 'Mobil',
        items: [
          'Flutter / Dart',
          'React Native',
          'Offline-First SQLite',
          'Delta Sync',
        ],
      },
      {
        label: 'Süreç & Altyapı',
        items: [
          'Git & GitHub',
          'Agile (Scrum & Sprint)',
          'Docker & Linux',
          'Supabase / Vercel',
          'CI/CD & OpenTelemetry',
        ],
      },
    ],
    education: [
      {
        period: 'Eylül 2025 – Haziran 2027',
        title: 'Ön-Yüz Yazılım Geliştirme (Ön Lisans)',
        institution: 'Sakarya Uygulamalı Bilimler Üniversitesi',
        note: 'Beklenen Mezuniyet: Haziran 2027 — Modern web teknolojileri, kullanıcı odaklı arayüz mimarisi ve çevik yazılım süreçleri.',
      },
    ],
    languages: [
      {
        name: 'Türkçe',
        level: 'Ana Dil',
      },
      {
        name: 'İngilizce',
        level: 'B2 — Profesyonel Çalışma Yetkinliği',
      },
    ],
  },
  en: {
    summary:
      'Full Stack Developer & Mobile Developer based in Adana / Sakarya and studying Front-End Software Development (Associate Degree, expected graduation: June 2027) at Sakarya University of Applied Sciences. I build user-focused web and mobile products in agile workflows across React, Next.js, TypeScript, Flutter/Dart, Python, PostgreSQL/Prisma, and RESTful APIs.',
    location: SITE_CONFIG.location,
    email: SITE_CONFIG.email,
    github: SITE_CONFIG.social.github,
    linkedin: SITE_CONFIG.social.linkedin,
    experience: [
      {
        period: 'Jul 2026 – Aug 2026',
        role: 'Software Intern (Summer Internship)',
        org: 'Reopiya',
        summary:
          'Owned and built the entire frontend architecture of the company\'s "ERP-Lite" product solo from scratch.',
        highlights: [
          'Independently designed and shipped the complete frontend architecture for "ERP-Lite".',
          'Delivered on schedule within a 4-week Agile sprint cycle.',
        ],
        tags: ['Independent Ownership', 'ERP Interface'],
      },
      {
        period: 'Jun 2026 – Jul 2026',
        role: 'Software Intern',
        org: 'Software Persona',
        summary:
          'Contributed to frontend development across 4 distinct MVP products with rapid prototyping focus.',
        highlights: [
          'Actively built frontend interfaces across 4 different MVP (Minimum Viable Product) projects.',
          'Gained hands-on experience taking diverse concepts from prototype to user-ready delivery.',
        ],
        tags: ['Reference Letter', 'Certified Developer'],
      },
      {
        period: 'Oct 2025',
        role: 'Vice Captain (Team 316+1)',
        org: 'NASA Space Apps Hackathon',
        summary:
          'Coordinated team operations, ideation, and crisis management under tight hackathon deadlines at the Local Event.',
        highlights: [
          'Served as Vice Captain of Team 316+1, organizing collaboration and execution.',
          'Led problem solving, ideation, and crisis response under strict time constraints.',
        ],
        tags: ['Leadership & Teamwork', 'Participation Certificate'],
      },
    ],
    skills: [
      {
        label: 'Web & Frontend',
        items: [
          'HTML5 & CSS3',
          'JavaScript (ES6+)',
          'TypeScript',
          'React.js / React 19',
          'Next.js (App Router)',
          'Tailwind CSS / Bootstrap',
          'Responsive Design',
          'Three.js / R3F / GLSL',
        ],
      },
      {
        label: 'Backend & Data',
        items: [
          'Node.js',
          'Python',
          'PostgreSQL & RLS',
          'Prisma ORM',
          'RESTful API Integration',
          'Redis / SSE',
        ],
      },
      {
        label: 'Mobile',
        items: [
          'Flutter / Dart',
          'React Native',
          'Offline-First SQLite',
          'Delta Sync',
        ],
      },
      {
        label: 'Workflow & Infra',
        items: [
          'Git & GitHub',
          'Agile (Scrum & Sprint)',
          'Docker & Linux',
          'Supabase / Vercel',
          'CI/CD & OpenTelemetry',
        ],
      },
    ],
    education: [
      {
        period: 'Sep 2025 – Jun 2027',
        title: 'Front-End Software Development (Associate Degree)',
        institution: 'Sakarya University of Applied Sciences',
        note: 'Expected Graduation: June 2027 — Modern web engineering, user-focused interface architecture, and agile product delivery.',
      },
    ],
    languages: [
      {
        name: 'Turkish',
        level: 'Native',
      },
      {
        name: 'English',
        level: 'B2 — Professional Working Proficiency',
      },
    ],
  },
};
