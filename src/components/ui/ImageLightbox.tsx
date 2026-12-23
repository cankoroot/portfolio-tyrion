'use client';

import * as React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { cn, safeMediaPath } from '@/lib/utils';

export interface LightboxImageItem {
  src: string;
  alt: string;
  caption?: string;
  downloadName?: string;
}

const ZOOM_STEPS = [1, 1.75, 2.5] as const;

const SAFE_CHAT_ATTACHMENT_URL =
  /^\/api\/chat\/attachments\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isSafeLightboxUrl(url: string | null | undefined): string | null {
  if (!url || typeof url !== 'string') {
    return null;
  }
  const trimmed = url.trim();
  if (SAFE_CHAT_ATTACHMENT_URL.test(trimmed)) {
    return trimmed;
  }
  return safeMediaPath(trimmed);
}

function sanitizeDownloadName(raw: string | undefined): string {
  const cleaned = (raw ?? 'image')
    .replace(/[\u0000-\u001f\u007f"<>:|?*\\/]/g, '_')
    .trim()
    .slice(0, 120);
  return cleaned || 'image';
}

export interface ImageLightboxProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  images: LightboxImageItem[];
  initialIndex?: number;
  allowDownload?: boolean;
}

export function ImageLightbox({
  open,
  onOpenChange,
  images,
  initialIndex = 0,
  allowDownload = false,
}: ImageLightboxProps) {
  const safeImages = React.useMemo(
    () =>
      images
        .map((item) => {
          const validSrc = isSafeLightboxUrl(item.src);
          return validSrc ? { ...item, src: validSrc } : null;
        })
        .filter((item): item is LightboxImageItem => item !== null),
    [images]
  );

  const [index, setIndex] = React.useState(0);
  const [zoomStep, setZoomStep] = React.useState(0);

  React.useEffect(() => {
    if (open) {
      const bounded =
        safeImages.length > 0
          ? Math.max(0, Math.min(safeImages.length - 1, initialIndex))
          : 0;
      const timer = window.setTimeout(() => {
        setIndex(bounded);
        setZoomStep(0);
      }, 0);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [open, initialIndex, safeImages.length]);

  const hasMultiple = safeImages.length > 1;
  const active = safeImages[index] ?? safeImages[0] ?? null;
  const zoom = ZOOM_STEPS[zoomStep] ?? 1;

  const goPrev = React.useCallback(() => {
    if (!hasMultiple) return;
    setIndex((prev) => (prev - 1 + safeImages.length) % safeImages.length);
    setZoomStep(0);
  }, [hasMultiple, safeImages.length]);

  const goNext = React.useCallback(() => {
    if (!hasMultiple) return;
    setIndex((prev) => (prev + 1) % safeImages.length);
    setZoomStep(0);
  }, [hasMultiple, safeImages.length]);

  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrev();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        goNext();
      } else if (event.key === '+' || event.key === '=') {
        setZoomStep((s) => Math.min(ZOOM_STEPS.length - 1, s + 1));
      } else if (event.key === '-') {
        setZoomStep((s) => Math.max(0, s - 1));
      } else if (event.key === '0') {
        setZoomStep(0);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, goPrev, goNext]);

  return (
    <Dialog.Root open={open && Boolean(active)} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="no-print fixed inset-0 z-[80] bg-[#0a0b0c]/92 backdrop-blur-sm" />
        <Dialog.Content
          data-lenis-prevent
          aria-describedby={undefined}
          className="no-print fixed inset-3 z-[85] m-auto flex max-h-[92vh] max-w-6xl flex-col overflow-hidden rounded-[2px] border border-[#f0ede6]/25 bg-[#0e1013] sm:inset-6"
        >
          <Dialog.Title className="sr-only">
            {active?.alt ?? 'Image preview'}
          </Dialog.Title>

          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f0ede6]/12 bg-[#121316] px-4 py-2.5">
            <div className="flex min-w-0 items-center gap-3">
              {hasMultiple ? (
                <span className="shrink-0 font-mono text-[11px] font-medium text-[#ff4d00]">
                  {`${index + 1} / ${safeImages.length}`}
                </span>
              ) : null}
              <span className="truncate font-mono text-[11px] tracking-[0.1em] text-[#f0ede6] uppercase">
                {active?.caption ?? active?.alt ?? 'IMAGE'}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setZoomStep((s) => Math.max(0, s - 1))}
                disabled={zoomStep === 0}
                aria-label="Zoom out"
                className="inline-flex h-7 w-7 items-center justify-center rounded-[1px] border border-[#f0ede6]/20 bg-[#0a0b0c] text-[#f0ede6] transition-colors hover:border-[#ff4d00] hover:text-[#ff4d00] disabled:opacity-35"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[40px] text-center font-mono text-[10px] text-[#8a8984]">
                {`${zoom}×`}
              </span>
              <button
                type="button"
                onClick={() =>
                  setZoomStep((s) => Math.min(ZOOM_STEPS.length - 1, s + 1))
                }
                disabled={zoomStep === ZOOM_STEPS.length - 1}
                aria-label="Zoom in"
                className="inline-flex h-7 w-7 items-center justify-center rounded-[1px] border border-[#f0ede6]/20 bg-[#0a0b0c] text-[#f0ede6] transition-colors hover:border-[#ff4d00] hover:text-[#ff4d00] disabled:opacity-35"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              {zoomStep > 0 ? (
                <button
                  type="button"
                  onClick={() => setZoomStep(0)}
                  aria-label="Reset zoom"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-[1px] border border-[#f0ede6]/20 bg-[#0a0b0c] text-[#f0ede6] transition-colors hover:border-[#ff4d00] hover:text-[#ff4d00]"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
              ) : null}

              {allowDownload && active ? (
                <a
                  href={active.src}
                  download={sanitizeDownloadName(active.downloadName ?? active.alt)}
                  aria-label="Download image"
                  className="inline-flex h-7 items-center gap-1 rounded-[1px] border border-[#f0ede6]/20 bg-[#0a0b0c] px-2 font-mono text-[10px] tracking-[0.1em] text-[#f0ede6] uppercase transition-colors hover:border-[#ff4d00] hover:text-[#ff4d00]"
                >
                  <Download className="h-3 w-3" />
                  <span className="hidden sm:inline">DL</span>
                </a>
              ) : null}

              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="Close image preview"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-[1px] border border-[#f0ede6]/20 bg-[#0a0b0c] text-[#f0ede6] transition-colors hover:border-[#ff4d00] hover:text-[#ff4d00]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </Dialog.Close>
            </div>
          </div>

          <div className="relative flex flex-1 items-center justify-center overflow-auto bg-[#0a0b0c] p-4">
            {hasMultiple ? (
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous image"
                className="fixed left-5 top-1/2 z-10 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-[2px] border border-[#f0ede6]/20 bg-[#121316]/90 text-[#f0ede6] transition-colors hover:border-[#ff4d00] hover:text-[#ff4d00] sm:left-9"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            ) : null}

            {active ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={active.src}
                alt={active.alt}
                referrerPolicy="no-referrer"
                onDoubleClick={() =>
                  setZoomStep((s) => (s === 0 ? 1 : 0))
                }
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: 'center center',
                }}
                className={cn(
                  'max-h-[76vh] w-auto select-none object-contain transition-transform duration-200',
                  zoom > 1 ? 'cursor-zoom-out' : 'cursor-zoom-in'
                )}
              />
            ) : null}

            {hasMultiple ? (
              <button
                type="button"
                onClick={goNext}
                aria-label="Next image"
                className="fixed right-5 top-1/2 z-10 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-[2px] border border-[#f0ede6]/20 bg-[#121316]/90 text-[#f0ede6] transition-colors hover:border-[#ff4d00] hover:text-[#ff4d00] sm:right-9"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : null}
          </div>

          {active?.caption ? (
            <div className="border-t border-[#f0ede6]/10 bg-[#121316] px-4 py-2 font-mono text-[11px] text-[#8a8984]">
              {active.caption}
            </div>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
