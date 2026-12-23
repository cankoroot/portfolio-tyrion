'use client';

import * as React from 'react';
import Image from 'next/image';
import { Maximize2 } from 'lucide-react';
import { ShaderImage } from '@/components/3d/ShaderImage';
import { ImageLightbox } from '@/components/ui/ImageLightbox';
import { cn, safeMediaPath } from '@/lib/utils';
import type { ProjectGalleryItem } from '@/types/content';

export interface ProjectCoverLightboxProps {
  src: string;
  alt: string;
  caption?: string;
  gallery?: ProjectGalleryItem[];
  sizes?: string;
  priority?: boolean;
  openLabel?: string;
}

export function ProjectCoverLightbox({
  src,
  alt,
  caption,
  gallery,
  sizes = '(max-width: 1152px) 100vw, 1152px',
  priority = false,
  openLabel = 'Görseli büyüt',
}: ProjectCoverLightboxProps) {
  const [open, setOpen] = React.useState(false);
  const [initialIndex, setInitialIndex] = React.useState(0);

  const slides = React.useMemo(() => {
    if (gallery && gallery.length > 0) {
      const valid = gallery
        .map((item) => {
          const validSrc = safeMediaPath(item.src);
          return validSrc
            ? { src: validSrc, alt: item.caption || alt, caption: item.caption }
            : null;
        })
        .filter((item): item is { src: string; alt: string; caption: string } => item !== null);
      if (valid.length > 0) {
        return valid;
      }
    }
    const safeCover = safeMediaPath(src);
    return safeCover ? [{ src: safeCover, alt, caption: caption ?? alt }] : [];
  }, [gallery, src, alt, caption]);

  const openAt = (idx: number) => {
    setInitialIndex(idx);
    setOpen(true);
  };

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => openAt(0)}
        data-cursor="view"
        aria-label={`${openLabel}: ${alt}`}
        className="group relative block w-full cursor-pointer overflow-hidden rounded-[2px] text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#ff4d00]"
      >
        <ShaderImage
          src={src}
          alt={alt}
          sizes={sizes}
          priority={priority}
          className="aspect-[16/9] w-full rounded-[2px]"
        />
        <span
          aria-hidden="true"
          className="no-print absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-[2px] border border-[#f0ede6]/25 bg-[#0a0b0c]/85 px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-[#f0ede6] uppercase opacity-80 transition-colors group-hover:border-[#ff4d00] group-hover:text-[#ff4d00] group-hover:opacity-100"
        >
          <Maximize2 className="h-3 w-3" />
          <span>{slides.length > 1 ? `${openLabel} (${slides.length})` : openLabel}</span>
        </span>
      </button>

      {slides.length > 1 ? (
        <div
          className="no-print grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6"
          role="group"
          aria-label={alt}
        >
          {slides.map((slide, idx) => (
            <button
              key={`${slide.src}-${idx}`}
              type="button"
              onClick={() => openAt(idx)}
              aria-label={`${openLabel} ${idx + 1} / ${slides.length}: ${slide.caption}`}
              className={cn(
                'relative aspect-[16/9] overflow-hidden rounded-[2px] border bg-[#121316] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#ff4d00]',
                idx === 0
                  ? 'border-[#ff4d00]/65'
                  : 'border-[#f0ede6]/16 hover:border-[#ff4d00]'
              )}
            >
              <Image
                src={slide.src}
                alt={slide.caption}
                fill
                sizes="180px"
                referrerPolicy="no-referrer"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}

      <ImageLightbox
        open={open}
        onOpenChange={setOpen}
        images={slides}
        initialIndex={initialIndex}
      />
    </div>
  );
}
