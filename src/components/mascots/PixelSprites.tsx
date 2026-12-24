'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import type { MascotEmote } from '@/data/mascot-dialogues';

export type MascotPose = 'walk-a' | 'walk-b' | 'idle' | 'blink' | 'talk' | 'happy';

export interface SpriteProps {
  pose: MascotPose;
  facing: 'left' | 'right';
  className?: string;
}

export const BitSprite = React.memo(function BitSprite({
  pose,
  facing,
  className,
}: SpriteProps) {
  const isWalkA = pose === 'walk-a';
  const isWalkB = pose === 'walk-b';
  const isHappy = pose === 'happy';
  const isTalk = pose === 'talk';
  const isBlink = pose === 'blink';

  return (
    <svg
      viewBox="0 0 18 18"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={cn(
        'block h-11 w-11 sm:h-14 sm:w-14',
        facing === 'left' && 'scale-x-[-1]',
        className
      )}
    >
      {/* Antenna */}
      <rect
        x="8"
        y="0"
        width="2"
        height="2"
        fill={isHappy || isTalk ? '#ff4d00' : '#f0ede6'}
      />
      <rect x="8" y="2" width="1" height="1" fill="#8a8984" />

      {/* Head Outline & Chassis */}
      <rect x="4" y="3" width="10" height="7" fill="#0a0b0c" />
      <rect x="5" y="4" width="8" height="5" fill="#181a1f" />
      <rect x="5" y="4" width="8" height="1" fill="#2a2d34" />
      {/* Side Ears */}
      <rect x="3" y="5" width="1" height="3" fill="#8a8984" />
      <rect x="14" y="5" width="1" height="3" fill="#ff4d00" />

      {/* Visor Screen */}
      <rect x="6" y="5" width="7" height="3" fill="#0a0b0c" />

      {/* Eyes / Expression */}
      {isBlink ? (
        <>
          <rect x="7" y="7" width="2" height="1" fill="#2a2d34" />
          <rect x="10" y="7" width="2" height="1" fill="#2a2d34" />
        </>
      ) : isHappy ? (
        <>
          <rect x="7" y="5" width="1" height="1" fill="#ff4d00" />
          <rect x="6" y="6" width="1" height="1" fill="#ff4d00" />
          <rect x="8" y="6" width="1" height="1" fill="#ff4d00" />
          <rect x="11" y="5" width="1" height="1" fill="#ff4d00" />
          <rect x="10" y="6" width="1" height="1" fill="#ff4d00" />
          <rect x="12" y="6" width="1" height="1" fill="#ff4d00" />
        </>
      ) : isTalk ? (
        <>
          <rect x="7" y="5" width="2" height="1" fill="#ff4d00" />
          <rect x="10" y="5" width="2" height="1" fill="#ff4d00" />
          <rect x="7" y="7" width="1" height="1" fill="#f0ede6" />
          <rect x="9" y="7" width="1" height="1" fill="#f0ede6" />
          <rect x="11" y="7" width="1" height="1" fill="#f0ede6" />
        </>
      ) : (
        <>
          <rect x="7" y="6" width="2" height="1" fill="#ff4d00" />
          <rect x="10" y="6" width="2" height="1" fill="#ff4d00" />
        </>
      )}

      {/* Neck */}
      <rect x="7" y="10" width="4" height="1" fill="#2a2d34" />

      {/* Torso */}
      <rect x="5" y="11" width="8" height="4" fill="#0a0b0c" />
      <rect x="6" y="11" width="6" height="3" fill="#181a1f" />
      <rect x="6" y="12" width="6" height="2" fill="#2a2d34" />
      <rect x="9" y="12" width="2" height="1" fill="#ff4d00" />
      <rect x="7" y="13" width="1" height="1" fill="#f0ede6" />

      {/* Arms */}
      {isHappy ? (
        <>
          <rect x="3" y="9" width="2" height="3" fill="#8a8984" />
          <rect x="13" y="9" width="2" height="3" fill="#8a8984" />
        </>
      ) : isWalkA ? (
        <>
          <rect x="3" y="11" width="2" height="2" fill="#8a8984" />
          <rect x="13" y="12" width="2" height="2" fill="#f0ede6" />
        </>
      ) : isWalkB ? (
        <>
          <rect x="3" y="12" width="2" height="2" fill="#f0ede6" />
          <rect x="13" y="11" width="2" height="2" fill="#8a8984" />
        </>
      ) : (
        <>
          <rect x="3" y="11" width="2" height="3" fill="#8a8984" />
          <rect x="13" y="11" width="2" height="3" fill="#8a8984" />
        </>
      )}

      {/* Legs & Boots */}
      {isWalkA ? (
        <>
          <rect x="5" y="15" width="2" height="2" fill="#8a8984" />
          <rect x="4" y="17" width="3" height="1" fill="#f0ede6" />
          <rect x="10" y="15" width="2" height="1" fill="#8a8984" />
          <rect x="11" y="16" width="3" height="1" fill="#f0ede6" />
        </>
      ) : isWalkB ? (
        <>
          <rect x="6" y="15" width="2" height="1" fill="#8a8984" />
          <rect x="7" y="16" width="3" height="1" fill="#f0ede6" />
          <rect x="11" y="15" width="2" height="2" fill="#8a8984" />
          <rect x="11" y="17" width="3" height="1" fill="#f0ede6" />
        </>
      ) : (
        <>
          <rect x="6" y="15" width="2" height="2" fill="#8a8984" />
          <rect x="6" y="17" width="2" height="1" fill="#f0ede6" />
          <rect x="10" y="15" width="2" height="2" fill="#8a8984" />
          <rect x="10" y="17" width="2" height="1" fill="#f0ede6" />
        </>
      )}
    </svg>
  );
});

export const ByteSprite = React.memo(function ByteSprite({
  pose,
  facing,
  className,
}: SpriteProps) {
  const isWalkA = pose === 'walk-a';
  const isWalkB = pose === 'walk-b';
  const isHappy = pose === 'happy';
  const isTalk = pose === 'talk';
  const isBlink = pose === 'blink';

  return (
    <svg
      viewBox="0 0 18 18"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={cn(
        'block h-11 w-11 sm:h-14 sm:w-14',
        facing === 'right' && 'scale-x-[-1]',
        className
      )}
    >
      {/* Ears */}
      <rect x="4" y="2" width="2" height="3" fill="#0a0b0c" />
      <rect x="5" y="3" width="1" height="1" fill="#ff4d00" />
      <rect x="10" y="2" width="2" height="3" fill="#0a0b0c" />
      <rect x="10" y="3" width="1" height="1" fill="#ff4d00" />

      {/* Head Outline & Bone-White Fur */}
      <rect x="3" y="4" width="10" height="5" fill="#0a0b0c" />
      <rect x="4" y="4" width="8" height="5" fill="#f0ede6" />
      <rect x="11" y="5" width="1" height="4" fill="#8a8984" />

      {/* Eyes / Face */}
      {isBlink ? (
        <>
          <rect x="5" y="7" width="1" height="1" fill="#8a8984" />
          <rect x="8" y="7" width="1" height="1" fill="#8a8984" />
        </>
      ) : isHappy ? (
        <>
          <rect x="5" y="6" width="1" height="1" fill="#0a0b0c" />
          <rect x="8" y="6" width="1" height="1" fill="#0a0b0c" />
          <rect x="4" y="7" width="1" height="1" fill="#ff4d00" />
          <rect x="9" y="7" width="1" height="1" fill="#ff4d00" />
        </>
      ) : (
        <>
          <rect x="5" y="6" width="1" height="2" fill="#0a0b0c" />
          <rect x="8" y="6" width="1" height="2" fill="#0a0b0c" />
        </>
      )}

      {/* Nose / Mouth */}
      {isTalk ? (
        <rect x="6" y="7" width="2" height="2" fill="#ff4d00" />
      ) : (
        <rect x="6" y="7" width="1" height="1" fill="#ff4d00" />
      )}

      {/* Iconic Signal-Orange Scarf / Collar */}
      <rect x="4" y="9" width="8" height="2" fill="#ff4d00" />
      <rect x="12" y="10" width="2" height="2" fill="#ff4d00" />

      {/* Body */}
      <rect x="4" y="11" width="9" height="4" fill="#0a0b0c" />
      <rect x="5" y="11" width="7" height="4" fill="#f0ede6" />
      <rect x="10" y="11" width="2" height="3" fill="#8a8984" />
      <rect x="5" y="14" width="2" height="1" fill="#2a2d34" />

      {/* Tail */}
      {isWalkA || isHappy ? (
        <>
          <rect x="13" y="10" width="1" height="3" fill="#f0ede6" />
          <rect x="14" y="8" width="2" height="2" fill="#f0ede6" />
          <rect x="15" y="7" width="1" height="1" fill="#8a8984" />
        </>
      ) : isWalkB ? (
        <>
          <rect x="13" y="12" width="2" height="1" fill="#f0ede6" />
          <rect x="15" y="11" width="1" height="2" fill="#8a8984" />
        </>
      ) : (
        <>
          <rect x="13" y="11" width="1" height="2" fill="#f0ede6" />
          <rect x="14" y="9" width="1" height="2" fill="#8a8984" />
        </>
      )}

      {/* Paws */}
      {isWalkA ? (
        <>
          <rect x="4" y="15" width="2" height="2" fill="#f0ede6" />
          <rect x="7" y="15" width="1" height="1" fill="#8a8984" />
          <rect x="10" y="15" width="2" height="2" fill="#f0ede6" />
        </>
      ) : isWalkB ? (
        <>
          <rect x="6" y="15" width="2" height="2" fill="#f0ede6" />
          <rect x="9" y="15" width="1" height="1" fill="#8a8984" />
          <rect x="11" y="15" width="2" height="2" fill="#f0ede6" />
        </>
      ) : (
        <>
          <rect x="5" y="15" width="2" height="2" fill="#f0ede6" />
          <rect x="10" y="15" width="2" height="2" fill="#f0ede6" />
        </>
      )}
    </svg>
  );
});

export const PixelEmote = React.memo(function PixelEmote({
  emote,
}: {
  emote: MascotEmote;
}) {
  if (emote === 'spark') {
    return (
      <svg
        viewBox="0 0 9 9"
        shapeRendering="crispEdges"
        aria-hidden="true"
        className="h-4 w-4"
      >
        <rect x="4" y="0" width="2" height="2" fill="#ff4d00" />
        <rect x="3" y="2" width="2" height="2" fill="#ff4d00" />
        <rect x="2" y="4" width="5" height="1" fill="#f0ede6" />
        <rect x="4" y="5" width="2" height="2" fill="#ff4d00" />
        <rect x="3" y="7" width="2" height="2" fill="#ff4d00" />
      </svg>
    );
  }

  if (emote === 'heart') {
    return (
      <svg
        viewBox="0 0 9 9"
        shapeRendering="crispEdges"
        aria-hidden="true"
        className="h-4 w-4"
      >
        <rect x="1" y="1" width="2" height="2" fill="#ff4d00" />
        <rect x="6" y="1" width="2" height="2" fill="#ff4d00" />
        <rect x="0" y="2" width="9" height="2" fill="#ff4d00" />
        <rect x="1" y="4" width="7" height="1" fill="#ff4d00" />
        <rect x="2" y="5" width="5" height="1" fill="#ff4d00" />
        <rect x="3" y="6" width="3" height="1" fill="#ff4d00" />
        <rect x="4" y="7" width="1" height="1" fill="#ff4d00" />
        <rect x="2" y="2" width="1" height="1" fill="#f0ede6" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 9 9"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="h-4 w-4"
    >
      <rect x="4" y="1" width="1" height="1" fill="#ff4d00" />
      <rect x="2" y="2" width="2" height="1" fill="#f0ede6" />
      <rect x="5" y="2" width="2" height="1" fill="#f0ede6" />
      <rect x="1" y="4" width="1" height="2" fill="#ff4d00" />
      <rect x="7" y="4" width="1" height="2" fill="#ff4d00" />
      <rect x="3" y="4" width="3" height="1" fill="#f0ede6" />
      <rect x="4" y="6" width="1" height="2" fill="#ff4d00" />
    </svg>
  );
});
