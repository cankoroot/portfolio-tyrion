import { ArrowUpRight, Gamepad2, Info } from 'lucide-react';
import { Reveal } from '@/components/animations/Reveal';
import { Badge } from '@/components/ui/badge';
import { HardwareModule } from '@/components/ui/hardware-module';
import type { Dictionary } from '@/lib/i18n';
import { safeExternalUrl } from '@/lib/utils';
import type { LocalizedSideQuest } from '@/types/content';

export function SideQuestsSection({
  quests,
  copy,
}: {
  quests: LocalizedSideQuest[];
  copy: Dictionary['sideQuests'];
}) {
  return (
    <section
      id="side-quests"
      data-atmosphere="engineering"
      className="relative z-10 border-t border-[#f0ede6]/12 bg-[#0b0c0f]/82"
    >
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col gap-3 border-b border-[#f0ede6]/12 pb-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-mono text-[10px] tracking-[0.18em] text-[#ffd400] uppercase">
                {copy.eyebrow}
              </p>
              <h2 className="font-display mt-2 text-2xl font-semibold tracking-[-0.025em] text-[#f0ede6] sm:text-3xl">
                {copy.title}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#8a8984]">
                {copy.description}
              </p>
            </div>
          </div>
        </Reveal>

        {quests.length === 0 ? (
          <div className="mt-8">
            <HardwareModule
              tone="carbon"
              className="flex flex-col items-center justify-center px-6 py-12 text-center"
            >
              <p className="font-mono text-[10px] tracking-[0.18em] text-[#ff4d00] uppercase">
                {'SIDEQUESTS // 0'}
              </p>
              <Gamepad2
                className="mt-3 h-5 w-5 text-[#8a8984]"
                aria-hidden="true"
              />
              <h3 className="font-display mt-3 text-base font-semibold text-[#f0ede6]">
                {copy.emptyState}
              </h3>
            </HardwareModule>
          </div>
        ) : (
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {quests.map((quest, idx) => {
              const safeUrl = safeExternalUrl(quest.linkUrl);
              return (
                <Reveal key={quest.id} delay={idx * 0.05}>
                  <HardwareModule
                    tone="chassis"
                    className="flex h-full flex-col justify-between p-5 transition-colors hover:border-[#ffd400]/45"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <Badge variant="default">
                          {copy.kinds[quest.kind]}
                        </Badge>
                        {quest.badge ? (
                          <span className="inline-flex -rotate-2 items-center rounded-[1px] border border-[#0a0b0c] bg-[#ffd400] px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-[0.1em] text-[#0a0b0c] uppercase">
                            {quest.badge}
                          </span>
                        ) : null}
                      </div>
                      <h3 className="font-display text-lg font-medium tracking-[-0.015em] text-[#f0ede6]">
                        {quest.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-[#8a8984]">
                        {quest.summary}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#f0ede6]/10 pt-3">
                      <div className="flex flex-wrap gap-1.5">
                        {quest.techStack.slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-[1px] border border-[#f0ede6]/12 bg-[#0a0b0c] px-1.5 py-0.5 font-mono text-[10px] text-[#f0ede6]/75"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                      {safeUrl ? (
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.12em] text-[#ffd400] uppercase transition-colors hover:text-[#f0ede6]"
                        >
                          <span>{copy.openLink}</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                      ) : null}
                    </div>
                  </HardwareModule>
                </Reveal>
              );
            })}
          </div>
        )}

        <p className="mt-6 flex items-center gap-2 font-mono text-[10px] leading-relaxed text-[#8a8984]">
          <Info className="h-3.5 w-3.5 shrink-0 text-[#8a8984]/80" />
          <span>{copy.disclaimer}</span>
        </p>
      </div>
    </section>
  );
}
