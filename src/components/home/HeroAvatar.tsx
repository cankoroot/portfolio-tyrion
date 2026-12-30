'use client';

import * as React from 'react';
import { cn, safeAvatarPath } from '@/lib/utils';

function PixelPortraitFallback({ alt }: { alt: string }) {
  return (
    <svg
      role="img"
      aria-label={alt}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className="h-full w-full"
    >
      {/* Subtle transparent-bg pixel portrait inspired by industrial carbon/signal palette */}
      <rect x="5" y="1" width="6" height="1" fill="#181a1f" />
      <rect x="4" y="2" width="8" height="2" fill="#181a1f" />
      <rect x="3" y="4" width="10" height="2" fill="#23262d" />
      <rect x="4" y="5" width="8" height="5" fill="#e5c7a7" />
      <rect x="4" y="4" width="2" height="1" fill="#181a1f" />
      <rect x="9" y="4" width="3" height="1" fill="#181a1f" />
      <rect x="5" y="7" width="2" height="1" fill="#0a0b0c" />
      <rect x="9" y="7" width="2" height="1" fill="#0a0b0c" />
      <rect x="6" y="7" width="1" height="1" fill="#ff4d00" />
      <rect x="10" y="7" width="1" height="1" fill="#ff4d00" />
      <rect x="7" y="9" width="2" height="1" fill="#c79572" />
      <rect x="6" y="10" width="4" height="1" fill="#d9b491" />
      {/* Hoodie / jacket */}
      <rect x="3" y="11" width="10" height="4" fill="#181a1f" />
      <rect x="4" y="11" width="8" height="3" fill="#23262d" />
      <rect x="7" y="11" width="2" height="4" fill="#ff4d00" />
      <rect x="2" y="13" width="1" height="2" fill="#181a1f" />
      <rect x="13" y="13" width="1" height="2" fill="#181a1f" />
    </svg>
  );
}

export function HeroAvatar({
  avatarPath,
  tooltip,
  badge,
  alt = 'Burak "cankoroot" Yaldız',
  className,
}: {
  avatarPath: string | null | undefined;
  tooltip: string;
  badge?: string;
  alt?: string;
  className?: string;
}) {
  const safeSrc = safeAvatarPath(avatarPath);
  const [failedSrcs, setFailedSrcs] = React.useState<string[]>([]);
  const [open, setOpen] = React.useState(false);

  const candidateSrc =
    safeSrc && !failedSrcs.includes(safeSrc)
      ? safeSrc
      : !failedSrcs.includes('/avatar.png')
        ? '/avatar.png'
        : null;

  return (
    <div
      tabIndex={0}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      className={cn(
        'group relative inline-flex h-28 w-28 shrink-0 cursor-pointer items-center justify-center rounded-[2px] border border-[#f0ede6]/20 bg-[#121316]/60 p-2 backdrop-blur-sm transition-all duration-200 hover:border-[#ff4d00] hover:shadow-[0_0_24px_rgba(255,77,0,0.16)] focus:border-[#ff4d00] focus:outline-none sm:h-32 sm:w-32',
        className
      )}
    >
      {/* Corner hardware ticks */}
      <span
        aria-hidden="true"
        className="absolute -left-px -top-px h-2.5 w-2.5 border-l-2 border-t-2 border-[#ff4d00]"
      />
      <span
        aria-hidden="true"
        className="absolute -bottom-px -right-px h-2.5 w-2.5 border-b-2 border-r-2 border-[#ff4d00]"
      />

      {candidateSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={candidateSrc}
          alt={alt}
          onError={() =>
            setFailedSrcs((prev) =>
              prev.includes(candidateSrc) ? prev : [...prev, candidateSrc]
            )
          }
          className="pixel-canvas h-full w-full object-contain transition-transform duration-200 [image-rendering:pixelated] group-hover:scale-[1.03]"
          style={{ imageRendering: 'pixelated' }}
        />
      ) : (
        <PixelPortraitFallback alt={alt} />
      )}

      {badge?.trim() ? (
        <span className="absolute -bottom-2.5 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-[1px] border border-[#f0ede6]/22 bg-[#0a0b0c] px-2 py-0.5 font-mono text-[9px] font-semibold tracking-[0.12em] text-[#ff4d00] uppercase">
          {badge}
        </span>
      ) : null}

      {tooltip.trim() ? (
        <div
          role="tooltip"
          className={cn(
            'pixel-bubble pointer-events-none absolute -top-3 left-1/2 z-30 w-max max-w-[220px] -translate-x-1/2 -translate-y-full rounded-[2px] border-2 border-[#0a0b0c] bg-[#f4efe2] px-3 py-1.5 text-center font-mono text-[10px] font-semibold leading-snug text-[#0a0b0c] shadow-[3px_3px_0px_#ff4d00] transition-all duration-150',
            open
              ? 'translate-y-[-104%] opacity-100'
              : 'translate-y-[-90%] opacity-0'
          )}
        >
          {tooltip}
        </div>
      ) : null}
    </div>
  );
}
