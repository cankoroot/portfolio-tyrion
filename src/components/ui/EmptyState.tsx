'use client';

import type { LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HardwareModule } from '@/components/ui/hardware-module';
import { cn } from '@/lib/utils';

export interface EmptyStateProps {
  code?: string;
  icon?: LucideIcon;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  code = 'INDEX // 0',
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  return (
    <HardwareModule
      tone="carbon"
      className={cn(
        'flex flex-col items-center justify-center px-6 py-12 text-center',
        className
      )}
    >
      <p className="font-mono text-[10px] tracking-[0.18em] text-[#ff4d00] uppercase">
        {code}
      </p>
      {Icon ? (
        <Icon className="mt-3 h-5 w-5 text-[#8a8984]" aria-hidden="true" />
      ) : null}
      <h3 className="font-display mt-3 text-base font-semibold text-[#f0ede6]">
        {title}
      </h3>
      {description ? (
        <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#8a8984]">
          {description}
        </p>
      ) : null}
      {actionLabel && onAction ? (
        <div className="mt-5">
          <Button type="button" variant="outline" size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      ) : null}
    </HardwareModule>
  );
}
