import { HardwareModule } from '@/components/ui/hardware-module';
import type { Locale } from '@/types/content';

export function SkillsMatrix({ locale }: { locale: Locale }) {
  const groups = [
    {
      index: '01',
      title: 'Full-Stack Web',
      items: [
        'HTML5 & CSS3',
        'JavaScript (ES6+) & TypeScript',
        'React.js / Next.js',
        'Tailwind CSS / Bootstrap',
        locale === 'tr' ? 'Responsive Tasarım' : 'Responsive Design',
        'Three.js / R3F / GLSL',
      ],
    },
    {
      index: '02',
      title: locale === 'tr' ? 'Backend & Veri' : 'Backend & Data',
      items: [
        'Node.js',
        'Python',
        'PostgreSQL & RLS',
        'Prisma ORM',
        locale === 'tr' ? 'RESTful API Entegrasyonu' : 'RESTful API Integration',
        'Redis & SSE',
      ],
    },
    {
      index: '03',
      title: locale === 'tr' ? 'Mobil Geliştirme' : 'Mobile Development',
      items: [
        'Flutter / Dart',
        'React Native',
        'Offline-First SQLite',
        'Delta Sync Protocols',
        'Outbox Queue Design',
        locale === 'tr' ? 'Çapraz Platform UI' : 'Cross-Platform UI',
      ],
    },
    {
      index: '04',
      title: locale === 'tr' ? 'Süreç & Altyapı' : 'Workflow & Infrastructure',
      items: [
        'Git & GitHub',
        'Agile (Scrum & Sprint)',
        'Docker & Linux',
        'GitHub Actions CI/CD',
        'Supabase / Vercel',
        'OpenTelemetry',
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
