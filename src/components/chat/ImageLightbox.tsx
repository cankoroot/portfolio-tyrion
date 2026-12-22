'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { Download, X } from 'lucide-react';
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

  return (
    <Dialog.Root open={open && Boolean(safeSrc)} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-[#0a0b0c]/92 backdrop-blur-sm" />
        <Dialog.Content
          data-lenis-prevent
          aria-describedby={undefined}
          className="fixed inset-4 z-[85] m-auto flex max-h-[90vh] max-w-5xl flex-col overflow-hidden rounded-[2px] border border-[#f0ede6]/25 bg-[#0e1013]"
        >
          <Dialog.Title className="sr-only">
            {name ?? 'Attachment preview'}
          </Dialog.Title>

          <div className="flex items-center justify-between border-b border-[#f0ede6]/12 bg-[#121316] px-4 py-2.5">
            <span className="truncate font-mono text-[11px] tracking-[0.12em] text-[#f0ede6] uppercase">
              {name ?? 'IMAGE'}
            </span>
            <div className="flex items-center gap-2">
              {safeSrc ? (
                <a
                  href={safeSrc}
                  download={name ?? 'image'}
                  className="inline-flex items-center gap-1.5 rounded-[1px] border border-[#f0ede6]/20 bg-[#0a0b0c] px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-[#f0ede6] uppercase transition-colors hover:border-[#ff4d00] hover:text-[#ff4d00]"
                >
                  <Download className="h-3 w-3" />
                  <span>DL</span>
                </a>
              ) : null}
              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="Close"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-[1px] border border-[#f0ede6]/20 bg-[#0a0b0c] text-[#f0ede6] transition-colors hover:border-[#ff4d00] hover:text-[#ff4d00]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </Dialog.Close>
            </div>
          </div>

          <div className="flex flex-1 items-center justify-center overflow-auto p-4">
            {safeSrc ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={safeSrc}
                alt={name ?? 'Attachment'}
                className="max-h-[76vh] w-auto object-contain"
              />
            ) : null}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
