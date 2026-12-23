'use client';

import { ImageLightbox as SharedImageLightbox } from '@/components/ui/ImageLightbox';
import { isSafeAttachmentUrl } from './realtime-client';

export interface ImageLightboxProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  src: string | null;
  name: string | null;
}

export function ImageLightbox({
  open,
  onOpenChange,
  src,
  name,
}: ImageLightboxProps) {
  const safeSrc = isSafeAttachmentUrl(src) ? src : null;
  const images = safeSrc
    ? [
        {
          src: safeSrc,
          alt: name ?? 'Attachment preview',
          caption: name ?? undefined,
          downloadName: name ?? 'attachment',
        },
      ]
    : [];

  return (
    <SharedImageLightbox
      open={open && Boolean(safeSrc)}
      onOpenChange={onOpenChange}
      images={images}
      allowDownload
    />
  );
}
