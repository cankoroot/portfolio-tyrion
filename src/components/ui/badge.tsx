import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-[1px] border px-2 py-0.5 font-mono text-[10px] font-medium tracking-[0.14em] uppercase transition-colors',
  {
    variants: {
      variant: {
        default: 'border-[#f0ede6]/14 bg-[#181a1f] text-[#8a8984]',
        signal: 'border-[#ff4d00]/65 bg-[#ff4d00]/12 text-[#ff4d00]',
        bone: 'border-[#f0ede6]/35 bg-[#f0ede6]/8 text-[#f0ede6]',
        outline: 'border-[#f0ede6]/16 bg-transparent text-[#8a8984]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
