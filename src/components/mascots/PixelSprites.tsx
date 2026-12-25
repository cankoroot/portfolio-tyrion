'use client';

import * as React from 'react';
import type { MascotEmote } from '@/data/mascot-dialogues';
import { cn } from '@/lib/utils';
import { getMascotFrameImageData, type MascotAnimFrame } from './pixel-art-atlas';

export interface SpriteProps {
  frame: MascotAnimFrame;
  facing: 'left' | 'right';
  className?: string;
}

function useSpriteCanvas(
  mascot: 'bit' | 'byte',
  frame: MascotAnimFrame
): React.RefObject<HTMLCanvasElement | null> {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const imgData = getMascotFrameImageData(mascot, frame);
    if (!imgData) return;
    ctx.imageSmoothingEnabled = false;
    ctx.putImageData(imgData, 0, 0);
  }, [mascot, frame]);

  return canvasRef;
}

export const BitSprite = React.memo(function BitSprite({
  frame,
  facing,
  className,
}: SpriteProps) {
  const canvasRef = useSpriteCanvas('bit', frame);

  return (
    <canvas
      ref={canvasRef}
      width={32}
      height={32}
      aria-hidden="true"
      className={cn(
        'pixel-canvas block h-[72px] w-[72px] sm:h-[96px] sm:w-[96px]',
        facing === 'left' && 'scale-x-[-1]',
        className
      )}
    />
  );
});

export const ByteSprite = React.memo(function ByteSprite({
  frame,
  facing,
  className,
}: SpriteProps) {
  const canvasRef = useSpriteCanvas('byte', frame);

  return (
    <canvas
      ref={canvasRef}
      width={32}
      height={32}
      aria-hidden="true"
      className={cn(
        'pixel-canvas block h-[72px] w-[72px] sm:h-[96px] sm:w-[96px]',
        facing === 'right' && 'scale-x-[-1]',
        className
      )}
    />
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
        viewBox="0 0 11 11"
        shapeRendering="crispEdges"
        aria-hidden="true"
        className="h-5 w-5"
      >
        {/* Soft outline */}
        <rect x="4" y="0" width="3" height="2" fill="#07080a" />
        <rect x="3" y="2" width="4" height="2" fill="#07080a" />
        <rect x="2" y="4" width="7" height="3" fill="#07080a" />
        <rect x="4" y="7" width="4" height="2" fill="#07080a" />
        <rect x="3" y="9" width="3" height="2" fill="#07080a" />
        {/* Energy spark ramp */}
        <rect x="5" y="1" width="1" height="2" fill="#ff8a3d" />
        <rect x="4" y="3" width="2" height="2" fill="#ff4d00" />
        <rect x="3" y="5" width="5" height="1" fill="#ffd599" />
        <rect x="5" y="5" width="1" height="1" fill="#ffffff" />
        <rect x="5" y="6" width="2" height="2" fill="#ff4d00" />
        <rect x="4" y="8" width="1" height="2" fill="#cc3800" />
      </svg>
    );
  }

  if (emote === 'heart') {
    return (
      <svg
        viewBox="0 0 11 11"
        shapeRendering="crispEdges"
        aria-hidden="true"
        className="h-5 w-5"
      >
        {/* Dark outline */}
        <rect x="1" y="1" width="3" height="1" fill="#07080a" />
        <rect x="7" y="1" width="3" height="1" fill="#07080a" />
        <rect x="0" y="2" width="11" height="4" fill="#07080a" />
        <rect x="1" y="6" width="9" height="1" fill="#07080a" />
        <rect x="2" y="7" width="7" height="1" fill="#07080a" />
        <rect x="3" y="8" width="5" height="1" fill="#07080a" />
        <rect x="4" y="9" width="3" height="1" fill="#07080a" />
        <rect x="5" y="10" width="1" height="1" fill="#07080a" />
        {/* Heart shaded ramp */}
        <rect x="2" y="2" width="2" height="1" fill="#ff8a3d" />
        <rect x="7" y="2" width="2" height="1" fill="#ff4d00" />
        <rect x="1" y="3" width="9" height="2" fill="#ff4d00" />
        <rect x="2" y="5" width="7" height="1" fill="#ff4d00" />
        <rect x="3" y="6" width="5" height="1" fill="#cc3800" />
        <rect x="4" y="7" width="3" height="1" fill="#cc3800" />
        <rect x="5" y="8" width="1" height="1" fill="#7a1e00" />
        {/* Highlight glints */}
        <rect x="2" y="3" width="1" height="1" fill="#ffffff" />
        <rect x="3" y="3" width="1" height="1" fill="#ffd599" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 11 11"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="h-5 w-5"
    >
      {/* Signal wave arcs */}
      <rect x="5" y="4" width="1" height="3" fill="#07080a" />
      <rect x="4" y="5" width="3" height="1" fill="#ffd599" />
      <rect x="5" y="4" width="1" height="1" fill="#ffffff" />
      <rect x="2" y="3" width="1" height="5" fill="#ff8a3d" />
      <rect x="8" y="3" width="1" height="5" fill="#ff8a3d" />
      <rect x="3" y="2" width="1" height="1" fill="#ff4d00" />
      <rect x="3" y="8" width="1" height="1" fill="#cc3800" />
      <rect x="7" y="2" width="1" height="1" fill="#ff4d00" />
      <rect x="7" y="8" width="1" height="1" fill="#cc3800" />
      <rect x="0" y="2" width="1" height="7" fill="#f0ede6" />
      <rect x="10" y="2" width="1" height="7" fill="#f0ede6" />
      <rect x="1" y="1" width="1" height="1" fill="#9b958c" />
      <rect x="1" y="9" width="1" height="1" fill="#9b958c" />
      <rect x="9" y="1" width="1" height="1" fill="#9b958c" />
      <rect x="9" y="9" width="1" height="1" fill="#9b958c" />
    </svg>
  );
});
