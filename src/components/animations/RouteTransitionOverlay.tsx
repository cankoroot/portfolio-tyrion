'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';

export function RouteTransitionOverlay() {
  const pathname = usePathname();
  const prevPathRef = React.useRef<string | null>(null);
  const [wipeKey, setWipeKey] = React.useState(0);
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
      setWipeKey((k) => k + 1);
      setActive(true);
    }, 0);
    const endTimer = window.setTimeout(() => {
      setActive(false);
    }, 340);
    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(endTimer);
    };
  }, [pathname]);

  return (
    <AnimatePresence>
      {active ? (
        <motion.div
          key={wipeKey}
          aria-hidden="true"
          initial={{ scaleY: 0, originY: 1 }}
          animate={{ scaleY: [0, 1, 0], originY: [1, 1, 0] }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.32, ease: [0.19, 1, 0.22, 1], times: [0, 0.45, 1] }}
          className="pointer-events-none fixed inset-0 z-[70] border-y border-[#ff4d00] bg-[#0a0b0c]"
        />
      ) : null}
    </AnimatePresence>
  );
}
