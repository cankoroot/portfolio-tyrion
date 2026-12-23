'use client';

import * as React from 'react';
import { SITE_CONFIG } from '@/lib/site-config';

export function ConsoleEasterEgg() {
  const printedRef = React.useRef(false);

  React.useEffect(() => {
    if (printedRef.current) {
      return;
    }
    printedRef.current = true;

    const banner = [
      '  ██████╗ █████╗ ██████╗ ██████╗  ██████╗ ███╗   ██╗',
      ' ██╔════╝██╔══██╗██╔══██╗██╔══██╗██╔═══██╗████╗  ██║',
      ' ██║     ███████║██████╔╝██████╔╝██║   ██║██╔██╗ ██║',
      ' ██║     ██╔══██║██╔══██╗██╔══██╗██║   ██║██║╚██╗██║',
      ' ╚██████╗██║  ██║██║  ██║██████╔╝╚██████╔╝██║ ╚████║',
      '  ╚═════╝╚═╝  ╚═╝╚═╝  ╚═╝╚═════╝  ╚═════╝ ╚═╝  ╚═══╝',
    ].join('\n');

    console.info(
      `%c${banner}\n%c${SITE_CONFIG.name} // ${SITE_CONFIG.location}\n%cStack: TypeScript · Next.js · React · PostgreSQL · Prisma · Flutter · Three.js`,
      'color:#ff4d00;font-family:monospace;font-size:10px;line-height:1.15;',
      'color:#f0ede6;font-family:monospace;font-size:12px;font-weight:700;',
      'color:#8a8984;font-family:monospace;font-size:11px;'
    );
  }, []);

  return null;
}
