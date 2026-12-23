'use client';

import * as React from 'react';
import { getDictionary } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { Locale } from '@/types/content';

export interface ContactChannelTabsProps {
  locale: Locale;
  chatSlot: React.ReactNode;
  formSlot: React.ReactNode;
}

export function ContactChannelTabs({
  locale,
  chatSlot,
  formSlot,
}: ContactChannelTabsProps) {
  const [tab, setTab] = React.useState<'chat' | 'form'>('chat');
  const dict = getDictionary(locale).contact.tabs;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label={locale === 'tr' ? 'İletişim kanalı' : 'Contact channel'}
          className="inline-flex rounded-full border border-[#f0ede6]/14 bg-[#121316] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'chat'}
            onClick={() => setTab('chat')}
            className={cn(
              'rounded-full px-4 py-1.5 font-mono text-[11px] font-medium tracking-[0.12em] uppercase transition-colors',
              tab === 'chat'
                ? 'bg-[#ff4d00] text-[#0a0b0c]'
                : 'text-[#8a8984] hover:text-[#f0ede6]'
            )}
          >
            {`01 // ${dict.liveChat}`}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'form'}
            onClick={() => setTab('form')}
            className={cn(
              'rounded-full px-4 py-1.5 font-mono text-[11px] font-medium tracking-[0.12em] uppercase transition-colors',
              tab === 'form'
                ? 'bg-[#f0ede6] text-[#0a0b0c]'
                : 'text-[#8a8984] hover:text-[#f0ede6]'
            )}
          >
            {`02 // ${dict.classicForm}`}
          </button>
        </div>

        <p className="font-mono text-[10px] tracking-[0.14em] text-[#8a8984] uppercase">
          {locale === 'tr'
            ? 'SÜRTÜNMESİZ İLETİŞİM // ADANA / SAKARYA, TR'
            : 'DIRECT LINE // ADANA / SAKARYA, TR'}
        </p>
      </div>

      <div role="tabpanel">{tab === 'chat' ? chatSlot : formSlot}</div>
    </div>
  );
}
