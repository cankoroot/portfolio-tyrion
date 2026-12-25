'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import type { MascotId } from '@/data/mascot-dialogues';
import type { Locale } from '@/types/content';

export interface PixelSpeechBubbleProps {
  speaker: MascotId;
  text: string;
  locale: Locale;
  reducedMotion: boolean;
  onDismiss: () => void;
  onTypingDone?: () => void;
}

export function PixelSpeechBubble({
  speaker,
  text,
  locale,
  reducedMotion,
  onDismiss,
  onTypingDone,
}: PixelSpeechBubbleProps) {
  const [typedCount, setTypedCount] = React.useState(reducedMotion ? text.length : 0);
  const doneCalledRef = React.useRef(false);
  const onTypingDoneRef = React.useRef(onTypingDone);

  React.useEffect(() => {
    onTypingDoneRef.current = onTypingDone;
  }, [onTypingDone]);

  React.useEffect(() => {
    if (reducedMotion) {
      if (!doneCalledRef.current) {
        doneCalledRef.current = true;
        onTypingDoneRef.current?.();
      }
      return;
    }

    let current = 0;
    const interval = window.setInterval(() => {
      current += 1;
      if (current >= text.length) {
        setTypedCount(text.length);
        window.clearInterval(interval);
        if (!doneCalledRef.current) {
          doneCalledRef.current = true;
          onTypingDoneRef.current?.();
        }
      } else {
        setTypedCount(current);
      }
    }, 28);

    return () => {
      window.clearInterval(interval);
    };
  }, [text, reducedMotion]);

  const visibleText = reducedMotion ? text : text.slice(0, typedCount);
  const isTyping = !reducedMotion && typedCount < text.length;
  const speakerTag = speaker === 'bit' ? 'BIT //' : 'BYTE //';
  const closeLabel =
    locale === 'tr' ? 'Maskotları bu oturumda gizle' : 'Hide mascots for this session';

  return (
    <div className="relative w-[min(22rem,calc(100vw-2rem))]">
      <div
        className={cn(
          'pixel-bubble pointer-events-auto relative px-3.5 py-2.5 text-[#f0ede6]',
          !reducedMotion && 'pixel-bubble-pop'
        )}
      >
        <div className="mb-1 flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#ff4d00] uppercase">
            {speakerTag}
          </span>
          <button
            type="button"
            onClick={onDismiss}
            aria-label={closeLabel}
            className="inline-flex h-5 w-5 items-center justify-center rounded-[1px] border border-[#f0ede6]/25 bg-[#0a0b0c] font-mono text-xs leading-none text-[#8a8984] transition-colors hover:border-[#ff4d00] hover:text-[#ff4d00] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#ff4d00]"
          >
            ×
          </button>
        </div>

        <p className="min-h-[2.4rem] font-mono text-[11px] leading-relaxed text-[#f0ede6]/92 sm:text-xs">
          <span className="sr-only" aria-live="polite">
            {text}
          </span>
          <span aria-hidden="true">
            {visibleText}
            {isTyping ? (
              <span className="pixel-caret ml-0.5 inline-block text-[#ff4d00]">
                ▌
              </span>
            ) : null}
          </span>
        </p>
      </div>

      {/* Stepped pixel speech tail */}
      <div
        aria-hidden="true"
        className={cn(
          'flex flex-col',
          speaker === 'bit' ? 'ml-12 items-start' : 'mr-12 items-end'
        )}
      >
        <span className="h-[3px] w-[10px] border-x-[2px] border-[#f0ede6] bg-[#121316]" />
        <span
          className={cn(
            'h-[3px] w-[6px] border-x-[2px] border-[#f0ede6] bg-[#121316]',
            speaker === 'bit' ? 'ml-1' : 'mr-1'
          )}
        />
        <span
          className={cn(
            'h-[2px] w-[4px] bg-[#f0ede6]',
            speaker === 'bit' ? 'ml-2' : 'mr-2'
          )}
        />
      </div>
    </div>
  );
}
