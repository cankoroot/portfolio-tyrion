'use client';

import { cn } from '@/lib/utils';

export interface RolloverTextProps {
  children: string;
  className?: string;
}

export function RolloverText({ children, className }: RolloverTextProps) {
  return (
    <span
      className={cn(
        'group/roll relative inline-block h-[1.25em] overflow-hidden align-middle leading-[1.25em]',
        className
      )}
    >
      <span className="block transition-transform duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover/roll:-translate-y-full">
        {children}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-full block text-[#ff4d00] transition-transform duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover/roll:-translate-y-full"
      >
        {children}
      </span>
    </span>
  );
}
