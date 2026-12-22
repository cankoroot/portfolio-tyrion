'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { switchLocalePath } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { Locale } from '@/types/content';

export function LanguageSwitcher({
  locale,
  className,
}: {
  locale: Locale;
  className?: string;
}) {
  const pathname = usePathname() || `/${locale}`;
  const trHref = switchLocalePath(pathname, 'tr');
  const enHref = switchLocalePath(pathname, 'en');

  return (
    <div
      role="group"
      aria-label={locale === 'tr' ? 'Dil seçimi' : 'Language selector'}
      className={cn(
        'inline-flex items-center rounded-[2px] border border-[#f0ede6]/16 bg-[#121316] p-0.5 font-mono text-[10px] tracking-[0.14em]',
        className
      )}
    >
      <Link
        href={trHref}
        hrefLang="tr"
        aria-current={locale === 'tr' ? 'true' : undefined}
        className={cn(
          'rounded-[1px] px-2 py-1 transition-colors',
          locale === 'tr'
            ? 'bg-[#ff4d00] font-semibold text-[#0a0b0c]'
            : 'text-[#8a8984] hover:text-[#f0ede6]'
        )}
      >
        TR
      </Link>
      <Link
        href={enHref}
        hrefLang="en"
        aria-current={locale === 'en' ? 'true' : undefined}
        className={cn(
          'rounded-[1px] px-2 py-1 transition-colors',
          locale === 'en'
            ? 'bg-[#ff4d00] font-semibold text-[#0a0b0c]'
            : 'text-[#8a8984] hover:text-[#f0ede6]'
        )}
      >
        EN
      </Link>
    </div>
  );
}
