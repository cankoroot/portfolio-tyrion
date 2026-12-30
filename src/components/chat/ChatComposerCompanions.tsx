'use client';

import * as React from 'react';
import { BitSprite, ByteSprite } from '@/components/mascots/PixelSprites';
import type { MascotAnimFrame } from '@/components/mascots/pixel-art-atlas';
import type { Locale } from '@/types/content';

const BIT_DANCE_SEQUENCE: readonly MascotAnimFrame[] = [
  'dance-0',
  'dance-1',
  'dance-2',
  'dance-3',
];

const BYTE_LICK_SEQUENCE: readonly MascotAnimFrame[] = [
  'lick-0',
  'lick-1',
  'lick-2',
  'lick-1',
  'lick-2',
  'lick-3',
  'lick-0',
  'idle-0',
  'blink',
  'idle-1',
];

const COMPANION_TICK_MS = 240;

export function ChatComposerCompanions({ locale }: { locale: Locale }) {
  const [reducedMotion, setReducedMotion] = React.useState(false);
  const [tick, setTick] = React.useState(0);
  const [avatarSrc, setAvatarSrc] = React.useState('/avatar-smile.png');

  React.useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    const bootTimer = window.setTimeout(sync, 0);
    mq.addEventListener('change', sync);
    return () => {
      window.clearTimeout(bootTimer);
      mq.removeEventListener('change', sync);
    };
  }, []);

  React.useEffect(() => {
    if (reducedMotion) return;
    const interval = window.setInterval(() => {
      setTick((prev) => prev + 1);
    }, COMPANION_TICK_MS);
    return () => window.clearInterval(interval);
  }, [reducedMotion]);

  const bitFrame: MascotAnimFrame = reducedMotion
    ? 'dance-1'
    : BIT_DANCE_SEQUENCE[tick % BIT_DANCE_SEQUENCE.length]!;

  const byteFrame: MascotAnimFrame = reducedMotion
    ? 'lick-1'
    : BYTE_LICK_SEQUENCE[tick % BYTE_LICK_SEQUENCE.length]!;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative z-10 flex w-full select-none items-end justify-between px-6 sm:px-7"
    >
      {/* Left: Smiling pixel-art portrait flush to composer top edge */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={avatarSrc}
        alt={locale === 'tr' ? 'Gülümseyen Burak pixel art' : 'Smiling Burak pixel art'}
        onError={() => {
          if (avatarSrc !== '/avatar.png') {
            setAvatarSrc('/avatar.png');
          }
        }}
        className="pixel-canvas -mb-px block h-14 w-auto object-contain object-bottom sm:h-[68px]"
        style={{ imageRendering: 'pixelated' }}
      />

      {/* Right: BYTE (cat licking paw) & BIT (robot dancing) flush to composer top edge */}
      <div className="flex items-end gap-0.5 sm:gap-1">
        <ByteSprite
          frame={byteFrame}
          facing="left"
          className="-mb-[3px] h-[52px] w-[52px] sm:-mb-[4px] sm:h-[64px] sm:w-[64px]"
        />
        <BitSprite
          frame={bitFrame}
          facing="left"
          className="-mb-[3px] h-[52px] w-[52px] sm:-mb-[4px] sm:h-[64px] sm:w-[64px]"
        />
      </div>
    </div>
  );
}
