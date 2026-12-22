'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export interface MaskedTextProps {
  lines: string[];
  className?: string;
  lineClassName?: string;
  delay?: number;
  immediate?: boolean;
}

export function MaskedText({
  lines,
  className,
  lineClassName,
  delay = 0,
  immediate = false,
}: MaskedTextProps) {
  return (
    <span className={cn('block', className)}>
      {lines.map((line, index) => (
        <span key={`${index}-${line}`} className="block overflow-hidden">
          {immediate ? (
            <motion.span
              initial={{ y: '105%' }}
              animate={{ y: '0%' }}
              transition={{
                duration: 0.65,
                delay: delay + index * 0.08,
                ease: [0.19, 1, 0.22, 1],
              }}
              className={cn('block', lineClassName)}
            >
              {line}
            </motion.span>
          ) : (
            <motion.span
              initial={{ y: '105%' }}
              whileInView={{ y: '0%' }}
              viewport={{ once: true, amount: 'some' }}
              transition={{
                duration: 0.6,
                delay: delay + index * 0.07,
                ease: [0.19, 1, 0.22, 1],
              }}
              className={cn('block', lineClassName)}
            >
              {line}
            </motion.span>
          )}
        </span>
      ))}
    </span>
  );
}
