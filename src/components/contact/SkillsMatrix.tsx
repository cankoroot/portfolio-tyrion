import { HardwareModule } from '@/components/ui/hardware-module';
import type { Locale } from '@/types/content';

export function SkillsMatrix({ locale }: { locale: Locale }) {
  const groups = [
    {
      index: '01',
      title: 'Full-Stack Web',
      items: [
        'TypeScript (strict)',
        'Next.js 16 (App Router)',
        'React 19',
        'Tailwind CSS v4',
        'Three.js / R3F / GLSL',
        'Framer Motion',
      ],
    },
    {
      index: '02',
      title: locale === 'tr' ? 'Sistem Mimarisi' : 'Systems Architecture',
      items: [
        'PostgreSQL & RLS',
        'Prisma 7 / SQL Tuning',
        'Node.js / REST / SSE',
        'Redis & Rate Limiting',
        'Job Queues (SKIP LOCKED)',
        'Zod v4 Validation',
      ],
    },
    {
      index: '03',
      title:
        locale === 'tr' ? 'Mobil Uygulama Geliştirme' : 'Mobile Engineering',
      items: [
        'Flutter / Dart',
        'React Native',
        'Offline-First SQLite',
        'Delta Sync Protocols',
        'Outbox Queue Design',
        'Field Hardware / Barcode',
      ],
    },
    {
      index: '04',
      title: locale === 'tr' ? 'Araçlar & Altyapı' : 'Tooling & Infrastructure',
      items: [
        'Docker & Linux',
        'GitHub Actions CI/CD',
        'OpenTelemetry',
        'Supabase / Vercel',
        'Security Hardening',
        'Shiki & Unified AST',
      ],
    },
  ];

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {groups.map((group) => (
        <HardwareModule key={group.index} tone="chassis" className="p-5">
          <p className="font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
            {`${group.index} //`}
          </p>
          <h3 className="font-display mt-3 text-base font-semibold tracking-[-0.015em] text-[#f0ede6]">
            {group.title}
          </h3>
          <ul className="mt-4 space-y-2 border-t border-[#f0ede6]/10 pt-3.5 font-mono text-[11px] text-[#8a8984]">
            {group.items.map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <span className="h-1 w-1 shrink-0 bg-[#ff4d00]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </HardwareModule>
      ))}
    </div>
  );
}
