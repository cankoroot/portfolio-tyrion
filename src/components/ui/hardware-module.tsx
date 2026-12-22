import * as React from 'react';
import { cn } from '@/lib/utils';

export interface HardwareModuleProps
  extends React.HTMLAttributes<HTMLDivElement> {
  ticks?: boolean;
  tone?: 'chassis' | 'carbon' | 'surface';
}

export function HardwareModule({
  className,
  ticks = true,
  tone = 'chassis',
  children,
  ...props
}: HardwareModuleProps) {
  const bgClass =
    tone === 'carbon'
      ? 'bg-[#0a0b0c]/92'
      : tone === 'surface'
        ? 'bg-[#181a1f]/90'
        : 'bg-[#121316]/90';

  return (
    <div
      className={cn(
        'relative rounded-[2px] border border-[#f0ede6]/12',
        bgClass,
        className
      )}
      {...props}
    >
      {ticks ? (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-[4px] -top-[7px] font-mono text-[10px] leading-none text-[#f0ede6]/40 select-none"
          >
            +
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-[4px] -top-[7px] font-mono text-[10px] leading-none text-[#f0ede6]/40 select-none"
          >
            +
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-[6px] -left-[4px] font-mono text-[10px] leading-none text-[#f0ede6]/40 select-none"
          >
            +
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-[6px] -right-[4px] font-mono text-[10px] leading-none text-[#f0ede6]/40 select-none"
          >
            +
          </span>
        </>
      ) : null}
      {children}
    </div>
  );
}
