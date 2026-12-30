import { Coffee, Crosshair, Gamepad2, MapPin } from 'lucide-react';
import type { Dictionary } from '@/lib/i18n';
import type { Locale, SiteConfigData } from '@/types/content';

export function CompactNowStrip({
  locale,
  config,
  labels,
}: {
  locale: Locale;
  config: SiteConfigData;
  labels: Dictionary['now']['compactNow'];
}) {
  if (!config.showNowWidget) {
    return null;
  }

  const location =
    locale === 'tr' ? config.compactNow.locationTr : config.compactNow.locationEn;
  const focus =
    locale === 'tr' ? config.compactNow.focusTr : config.compactNow.focusEn;
  const energy =
    locale === 'tr' ? config.compactNow.energyTr : config.compactNow.energyEn;
  const game =
    locale === 'tr' ? config.compactNow.gameTr : config.compactNow.gameEn;

  const items = [
    { icon: MapPin, label: labels.location, value: location },
    { icon: Crosshair, label: labels.focus, value: focus },
    { icon: Coffee, label: labels.energy, value: energy },
    { icon: Gamepad2, label: labels.game, value: game },
  ];

  return (
    <section
      aria-label={labels.eyebrow}
      className="relative z-10 border-y border-[#f0ede6]/12 bg-[#0e1013]/88 backdrop-blur-sm"
    >
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-6">
          <div className="inline-flex shrink-0 items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.18em] text-[#ff4d00] uppercase">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#22c55e] opacity-65" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#22c55e]" />
            </span>
            <span>{labels.eyebrow}</span>
          </div>

          <dl className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-start gap-2.5 border-l border-[#f0ede6]/10 pl-3"
                >
                  <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8a8984]" />
                  <div className="min-w-0">
                    <dt className="font-mono text-[9px] tracking-[0.16em] text-[#8a8984] uppercase">
                      {item.label}
                    </dt>
                    <dd className="truncate font-mono text-xs text-[#f0ede6]">
                      {item.value}
                    </dd>
                  </div>
                </div>
              );
            })}
          </dl>
        </div>
      </div>
    </section>
  );
}
