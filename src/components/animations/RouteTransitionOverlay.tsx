'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';

export function RouteTransitionOverlay() {
  const pathname = usePathname();
  const prevPathRef = React.useRef<string | null>(null);
  const [signalKey, setSignalKey] = React.useState(0);
  const [active, setActive] = React.useState(false);

  React.useEffect(() => {
    if (prevPathRef.current === null) {
      prevPathRef.current = pathname;
      return;
    }
    if (prevPathRef.current === pathname) {
      return;
    }
    prevPathRef.current = pathname;
    const startTimer = window.setTimeout(() => {
      setSignalKey((k) => k + 1);
      setActive(true);
    }, 0);
    const endTimer = window.setTimeout(() => {
      setActive(false);
    }, 160);
    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(endTimer);
    };
  }, [pathname]);

  return (
    <AnimatePresence>
      {active ? (
        <motion.div
          key={signalKey}
          aria-hidden="true"
          initial={{ scaleX: 0, opacity: 1, transformOrigin: '0% 50%' }}
          animate={{ scaleX: 1, opacity: [1, 1, 0], transformOrigin: '0% 50%' }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="no-print pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px] bg-[#ff4d00]"
        />
      ) : null}
    </AnimatePresence>
  );
}
