import * as React from 'react';
import { cn } from '@/lib/utils';

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export function Input({ className, type = 'text', ...props }: InputProps) {
  return (
    <input
      type={type}
      className={cn(
        'flex h-11 w-full rounded-[2px] border border-[#f0ede6]/15 bg-[#121316] px-3.5 py-2 font-sans text-sm text-[#f0ede6] placeholder:text-[#8a8984]/75 transition-colors focus:border-[#ff4d00] focus:outline-none disabled:cursor-not-allowed disabled:opacity-45',
        className
      )}
      {...props}
    />
  );
}

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export function Textarea({ className, ...props }: TextareaProps) {
  return (
    <textarea
      className={cn(
        'flex min-h-[140px] w-full resize-y rounded-[2px] border border-[#f0ede6]/15 bg-[#121316] px-3.5 py-2.5 font-sans text-sm leading-relaxed text-[#f0ede6] placeholder:text-[#8a8984]/75 transition-colors focus:border-[#ff4d00] focus:outline-none disabled:cursor-not-allowed disabled:opacity-45',
        className
      )}
      {...props}
    />
  );
}
