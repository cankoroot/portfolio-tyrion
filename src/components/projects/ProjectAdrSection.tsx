import { HardwareModule } from '@/components/ui/hardware-module';
import { getDictionary } from '@/lib/i18n';
import type { Locale, ProjectAdr } from '@/types/content';

export interface ProjectAdrSectionProps {
  adrs: ProjectAdr[];
  locale: Locale;
}

export function ProjectAdrSection({ adrs, locale }: ProjectAdrSectionProps) {
  if (adrs.length === 0) {
    return null;
  }

  const dict = getDictionary(locale).projects;

  return (
    <section className="space-y-4">
      <h2 className="font-mono text-xs tracking-[0.18em] text-[#ff4d00] uppercase">
        {`05 // ${dict.adrTitle}`}
      </h2>

      <div className="grid gap-4 md:grid-cols-2">
        {adrs.map((adr) => (
          <HardwareModule
            key={adr.id}
            tone="chassis"
            className="flex flex-col gap-4 p-5"
          >
            <div className="border-b border-[#f0ede6]/10 pb-3">
              <p className="font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
                {adr.code}
              </p>
              <h3 className="font-display mt-1 text-base font-semibold text-[#f0ede6]">
                {adr.title}
              </h3>
            </div>

            <dl className="space-y-3 text-xs leading-relaxed">
              <div>
                <dt className="font-mono text-[10px] tracking-[0.14em] text-[#8a8984] uppercase">
                  {dict.adrLabels.context}
                </dt>
                <dd className="mt-1 text-[#f0ede6]/82">{adr.context}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] tracking-[0.14em] text-[#ff4d00] uppercase">
                  {dict.adrLabels.decision}
                </dt>
                <dd className="mt-1 text-[#f0ede6]/92">{adr.decision}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] tracking-[0.14em] text-[#8a8984] uppercase">
                  {dict.adrLabels.tradeoff}
                </dt>
                <dd className="mt-1 text-[#8a8984]">{adr.tradeoff}</dd>
              </div>
            </dl>
          </HardwareModule>
        ))}
      </div>
    </section>
  );
}
