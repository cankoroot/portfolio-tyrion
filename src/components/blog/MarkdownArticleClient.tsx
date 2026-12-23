'use client';

import * as React from 'react';
import { ChevronDown, List } from 'lucide-react';
import {
  ImageLightbox,
  type LightboxImageItem,
} from '@/components/ui/ImageLightbox';
import { cn, safeMediaPath } from '@/lib/utils';
import type { TocItem } from '@/types/content';

export interface MarkdownArticleClientProps {
  html: string;
  toc: TocItem[];
  tocTitle: string;
  copyLabel: string;
  copiedLabel: string;
  compact?: boolean;
}

export function MarkdownArticleClient({
  html,
  toc,
  tocTitle,
  copyLabel,
  copiedLabel,
  compact = false,
}: MarkdownArticleClientProps) {
  const contentRef = React.useRef<HTMLDivElement | null>(null);
  const copyLabelRef = React.useRef(copyLabel);
  const copiedLabelRef = React.useRef(copiedLabel);
  const [activeId, setActiveId] = React.useState<string>(toc[0]?.id ?? '');
  const [mobileTocOpen, setMobileTocOpen] = React.useState(false);
  const [gallery, setGallery] = React.useState<LightboxImageItem[]>([]);
  const [lightboxIndex, setLightboxIndex] = React.useState(0);
  const [lightboxOpen, setLightboxOpen] = React.useState(false);

  React.useEffect(() => {
    copyLabelRef.current = copyLabel;
    copiedLabelRef.current = copiedLabel;
  }, [copyLabel, copiedLabel]);

  // Enhance every Shiki <pre> block strictly via DOM APIs (never innerHTML).
  React.useEffect(() => {
    const root = contentRef.current;
    if (!root) {
      return;
    }

    const activeTimers = new Set<number>();
    const cleanups: Array<() => void> = [];
    const preNodes = Array.from(root.querySelectorAll('pre'));

    for (const pre of preNodes) {
      if (pre.dataset.codeEnhanced === 'true') {
        continue;
      }
      pre.dataset.codeEnhanced = 'true';

      const parent = pre.parentNode;
      if (!parent) {
        continue;
      }

      const language = pre.getAttribute('data-language') || 'plaintext';

      const wrapper = document.createElement('div');
      wrapper.className =
        'not-prose my-7 overflow-hidden rounded-[2px] border border-[#f0ede6]/14 bg-[#0e1013]';

      const toolbar = document.createElement('div');
      toolbar.className =
        'flex items-center justify-between border-b border-[#f0ede6]/10 bg-[#121316] px-4 py-2';

      const langBadge = document.createElement('span');
      langBadge.className =
        'font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[#8a8984]';
      langBadge.textContent = language;

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.setAttribute('data-cursor', 'copy');
      copyBtn.className =
        'rounded-[1px] border border-[#f0ede6]/16 bg-[#0a0b0c] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#f0ede6] transition-colors hover:border-[#ff4d00] hover:text-[#ff4d00]';
      copyBtn.textContent = copyLabelRef.current;

      let resetTimer: number | null = null;
      const handleCopy = () => {
        const codeText = pre.textContent ?? '';
        if (!navigator.clipboard) {
          return;
        }
        navigator.clipboard
          .writeText(codeText)
          .then(() => {
            if (resetTimer !== null) {
              window.clearTimeout(resetTimer);
              activeTimers.delete(resetTimer);
            }
            copyBtn.textContent = copiedLabelRef.current;
            copyBtn.setAttribute('data-cursor', 'copied');
            copyBtn.classList.add('border-[#ff4d00]', 'text-[#ff4d00]');
            resetTimer = window.setTimeout(() => {
              activeTimers.delete(resetTimer as number);
              resetTimer = null;
              copyBtn.textContent = copyLabelRef.current;
              copyBtn.setAttribute('data-cursor', 'copy');
              copyBtn.classList.remove('border-[#ff4d00]', 'text-[#ff4d00]');
            }, 1800);
            activeTimers.add(resetTimer);
          })
          .catch(() => {
            copyBtn.textContent = copyLabelRef.current;
          });
      };

      copyBtn.addEventListener('click', handleCopy);
      cleanups.push(() => copyBtn.removeEventListener('click', handleCopy));

      toolbar.appendChild(langBadge);
      toolbar.appendChild(copyBtn);

      parent.insertBefore(wrapper, pre);
      wrapper.appendChild(toolbar);
      wrapper.appendChild(pre);
    }

    return () => {
      for (const cleanup of cleanups) {
        cleanup();
      }
      for (const timer of activeTimers) {
        window.clearTimeout(timer);
      }
      activeTimers.clear();
    };
  }, [html]);

  // Enhance prose <img> elements to open inside the unified ImageLightbox gallery.
  React.useEffect(() => {
    const root = contentRef.current;
    if (!root) {
      return;
    }

    const imgNodes = Array.from(root.querySelectorAll('img'));
    const validItems: LightboxImageItem[] = [];
    const cleanups: Array<() => void> = [];

    for (const img of imgNodes) {
      const safeSrc = safeMediaPath(img.getAttribute('src'));
      if (!safeSrc) {
        continue;
      }
      const itemIndex = validItems.length;
      const altText = img.getAttribute('alt')?.trim() || 'Article image';
      validItems.push({
        src: safeSrc,
        alt: altText,
        caption: altText,
      });

      img.classList.add('cursor-zoom-in');
      img.setAttribute('tabindex', '0');
      img.setAttribute('role', 'button');
      img.setAttribute('aria-label', altText);

      const openItem = () => {
        setGallery(validItems);
        setLightboxIndex(itemIndex);
        setLightboxOpen(true);
      };
      const onKey = (event: KeyboardEvent) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openItem();
        }
      };

      img.addEventListener('click', openItem);
      img.addEventListener('keydown', onKey);
      cleanups.push(() => {
        img.removeEventListener('click', openItem);
        img.removeEventListener('keydown', onKey);
      });
    }

    return () => {
      for (const cleanup of cleanups) {
        cleanup();
      }
    };
  }, [html]);

  React.useEffect(() => {
    if (toc.length === 0 || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const headings = toc
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);

    if (headings.length === 0) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: '-96px 0px -65% 0px', threshold: 0.1 }
    );

    for (const heading of headings) {
      observer.observe(heading);
    }

    return () => observer.disconnect();
  }, [toc]);

  const proseBlock = (
    <>
      <div
        ref={contentRef}
        className="editorial-prose prose prose-invert max-w-none prose-headings:font-semibold prose-headings:text-[#f0ede6] prose-p:leading-relaxed prose-p:text-[#f0ede6]/85 prose-strong:text-[#f0ede6] prose-li:text-[#f0ede6]/85 prose-hr:border-[#f0ede6]/12"
        dangerouslySetInnerHTML={{ __html: html }}
      />
      <ImageLightbox
        open={lightboxOpen}
        onOpenChange={setLightboxOpen}
        images={gallery}
        initialIndex={lightboxIndex}
      />
    </>
  );

  if (compact || toc.length === 0) {
    return proseBlock;
  }

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="rounded-[2px] border border-[#f0ede6]/12 bg-[#121316] p-4 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileTocOpen((prev) => !prev)}
          aria-expanded={mobileTocOpen}
          className="flex w-full items-center justify-between font-mono text-[11px] uppercase tracking-[0.16em] text-[#f0ede6]"
        >
          <span className="inline-flex items-center gap-2">
            <List className="h-3.5 w-3.5 text-[#ff4d00]" />
            {tocTitle}
          </span>
          <ChevronDown
            className={cn(
              'h-4 w-4 transition-transform',
              mobileTocOpen ? 'rotate-180' : ''
            )}
          />
        </button>
        {mobileTocOpen ? (
          <nav
            aria-label={tocTitle}
            className="mt-3 space-y-2 border-t border-[#f0ede6]/10 pt-3"
          >
            {toc.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setMobileTocOpen(false)}
                className={cn(
                  'block text-xs transition-colors hover:text-[#ff4d00]',
                  item.level === 3 ? 'pl-4 text-[#8a8984]' : 'text-[#f0ede6]/85'
                )}
              >
                {item.text}
              </a>
            ))}
          </nav>
        ) : null}
      </div>

      <div className="min-w-0 lg:col-span-8">{proseBlock}</div>

      <aside className="hidden lg:col-span-4 lg:block">
        <div className="sticky top-28 rounded-[2px] border border-[#f0ede6]/12 bg-[#121316]/90 p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8a8984]">
            {tocTitle}
          </p>
          <nav
            aria-label={tocTitle}
            className="mt-4 space-y-2 border-l border-[#f0ede6]/12 pl-3"
          >
            {toc.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={cn(
                    '-ml-[13px] block border-l-2 pl-3 text-xs leading-snug transition-colors',
                    item.level === 3 ? 'ml-[-13px] pl-6' : '',
                    isActive
                      ? 'border-[#ff4d00] font-medium text-[#f0ede6]'
                      : 'border-transparent text-[#8a8984] hover:text-[#f0ede6]'
                  )}
                >
                  {item.text}
                </a>
              );
            })}
          </nav>
        </div>
      </aside>
    </div>
  );
}
