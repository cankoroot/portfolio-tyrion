import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[2px] font-mono text-xs font-medium uppercase tracking-[0.12em] transition-colors duration-150 disabled:pointer-events-none disabled:opacity-45 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#ff4d00]',
  {
    variants: {
      variant: {
        primary:
          'bg-[#ff4d00] text-[#0a0b0c] border border-[#ff4d00] hover:bg-[#f0ede6] hover:border-[#f0ede6] hover:text-[#0a0b0c]',
        secondary:
          'bg-transparent text-[#f0ede6] border border-[#f0ede6]/25 hover:bg-[#f0ede6] hover:text-[#0a0b0c] hover:border-[#f0ede6]',
        ghost: 'text-[#8a8984] hover:text-[#f0ede6] hover:bg-[#181a1f]',
        outline:
          'border border-[#f0ede6]/18 bg-[#121316] text-[#f0ede6] hover:border-[#ff4d00] hover:text-[#ff4d00]',
        danger:
          'bg-[#181a1f] text-[#ff4d00] border border-[#ff4d00]/50 hover:bg-[#ff4d00] hover:text-[#0a0b0c]',
      },
      size: {
        sm: 'h-8 px-3 text-[11px]',
        md: 'h-10 px-4 text-xs',
        lg: 'h-12 px-6 text-xs',
        icon: 'h-9 w-9 p-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { buttonVariants };
