import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SectionHeaderProps {
  index: string;
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  className?: string;
}

export function SectionHeader({
  index,
  title,
  description,
  actionLabel,
  actionHref,
  className,
}: SectionHeaderProps) {
  const normalizedIndex = index.includes('//') ? index : `${index} //`;

  return (
    <div
      className={cn(
        'flex flex-col gap-5 border-b border-[#f0ede6]/14 pb-6 md:flex-row md:items-end md:justify-between',
        className
      )}
    >
      <div className="max-w-3xl space-y-3">
        <p className="font-mono text-xs font-medium tracking-[0.18em] text-[#ff4d00] uppercase">
          {normalizedIndex}
        </p>
        <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#f0ede6] sm:text-4xl lg:text-5xl">
          {title}
        </h2>
        {description ? (
          <p className="max-w-2xl text-sm leading-relaxed text-[#8a8984] sm:text-base">
            {description}
          </p>
        ) : null}
      </div>

      {actionLabel && actionHref ? (
        <Link
          href={actionHref}
          data-cursor="view"
          className="group inline-flex w-fit shrink-0 items-center gap-1.5 border border-[#f0ede6]/16 bg-[#121316] px-3.5 py-2 font-mono text-[11px] tracking-[0.14em] text-[#f0ede6] uppercase transition-colors hover:border-[#ff4d00] hover:text-[#ff4d00]"
        >
          <span>{actionLabel}</span>
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      ) : null}
    </div>
  );
}
