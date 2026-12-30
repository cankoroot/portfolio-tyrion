import * as React from 'react';
import { HeroAvatar } from '@/components/home/HeroAvatar';
import type { Dictionary } from '@/lib/i18n';

function renderWhoamiBody(text: string): React.ReactNode[] {
  const parts = text.split(/(\bcankoroot\b|\bBurak\b)/g);
  return parts.map((part, idx) => {
    if (part === 'cankoroot') {
      return (
        <code
          key={idx}
          className="rounded-[2px] border border-[#f0ede6]/14 bg-[#181a1f] px-1.5 py-0.5 font-mono text-[0.88em] text-[#ff4d00]"
        >
          {part}
        </code>
      );
    }
    if (part === 'Burak') {
      return (
        <strong key={idx} className="font-semibold text-[#f0ede6]">
          {part}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function WhoamiSection({
  avatarPath,
  tooltip,
  copy,
}: {
  avatarPath: string | null | undefined;
  tooltip: string;
  copy: Dictionary['whoami'];
}) {
  return (
    <section
      id="whoami"
      aria-label={copy.title}
      className="relative z-10 border-t border-[#f0ede6]/12 bg-[#0c0d10]/85 backdrop-blur-sm"
    >
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="flex flex-col items-center gap-6 text-center md:flex-row md:items-center md:gap-8 md:text-left">
          <div className="pb-2 md:pb-0">
            <HeroAvatar
              avatarPath={avatarPath}
              tooltip={tooltip}
              badge={copy.badge}
            />
          </div>

          <div className="min-w-0 max-w-3xl space-y-2.5">
            <div className="flex flex-wrap items-center justify-center gap-2.5 md:justify-start">
              <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#ff4d00]">
                {copy.eyebrow}
              </span>
              <span className="text-[#f0ede6]/20" aria-hidden="true">
                {'//'}
              </span>
              <h2 className="font-mono text-xs tracking-[0.16em] text-[#8a8984] uppercase">
                {copy.title}
              </h2>
            </div>

            <p className="text-sm leading-relaxed text-[#f0ede6]/84 sm:text-[15px]">
              {renderWhoamiBody(copy.body)}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
