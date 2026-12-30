'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import {
  pickDialogueScene,
  POKE_REACTIONS,
  resolveMascotRouteContext,
  type DialogueScene,
  type MascotEmote,
  type MascotId,
} from '@/data/mascot-dialogues';
import { cn } from '@/lib/utils';
import type { Locale } from '@/types/content';
import {
  MASCOTS_CONTROL_EVENT,
  MASCOTS_MUTE_STORAGE_KEY,
  type MascotsControlAction,
} from './mascot-events';
import { BitSprite, ByteSprite, PixelEmote } from './PixelSprites';
import type { MascotAnimFrame } from './pixel-art-atlas';
import { PixelSpeechBubble } from './PixelSpeechBubble';

type MascotPhase =
  | 'cooldown'
  | 'walking-in'
  | 'talking'
  | 'farewell'
  | 'walking-out'
  | 'muted';

const INITIAL_DELAY_MS = 8_000;
const DIALOG_DEFER_MS = 8_000;
const WALK_IN_MS = 3_400;
const WALK_OUT_MS = 3_200;
const REDUCED_FADE_MS = 250;
const FAREWELL_MS = 1_400;
const POKE_DURATION_MS = 1_200;
const COOLDOWN_MIN_MS = 50_000;
const COOLDOWN_MAX_MS = 80_000;
const SPRITE_TICK_MS = 100;

function readMutedFlag(): boolean {
  try {
    return window.sessionStorage.getItem(MASCOTS_MUTE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function writeMutedFlag(muted: boolean): void {
  try {
    if (muted) {
      window.sessionStorage.setItem(MASCOTS_MUTE_STORAGE_KEY, '1');
    } else {
      window.sessionStorage.removeItem(MASCOTS_MUTE_STORAGE_KEY);
    }
  } catch {
    // Ignore storage access errors in strict privacy contexts.
  }
}

function randomCooldownMs(): number {
  return (
    COOLDOWN_MIN_MS + Math.random() * (COOLDOWN_MAX_MS - COOLDOWN_MIN_MS)
  );
}

export function MascotStage({
  locale,
  initialAction = null,
  onReadyStateChange,
}: {
  locale: Locale;
  initialAction?: MascotsControlAction | null;
  onReadyStateChange?: (ready: boolean) => void;
}) {
  const pathname = usePathname() ?? `/${locale}`;
  const isContactRoute = resolveMascotRouteContext(pathname) === 'contact';
  const pathnameRef = React.useRef(pathname);
  const isContactRouteRef = React.useRef(isContactRoute);
  const localeRef = React.useRef(locale);
  const initialActionRef = React.useRef<MascotsControlAction | null>(initialAction);
  const bootHandledRef = React.useRef(false);
  const onReadyStateChangeRef = React.useRef(onReadyStateChange);

  React.useEffect(() => {
    pathnameRef.current = pathname;
    isContactRouteRef.current = isContactRoute;
  }, [pathname, isContactRoute]);

  React.useEffect(() => {
    localeRef.current = locale;
  }, [locale]);

  React.useEffect(() => {
    onReadyStateChangeRef.current = onReadyStateChange;
  }, [onReadyStateChange]);

  React.useEffect(() => {
    if (!bootHandledRef.current && initialAction !== null) {
      initialActionRef.current = initialAction;
    }
  }, [initialAction]);

  const [reducedMotion, setReducedMotion] = React.useState(false);
  const reducedMotionRef = React.useRef(false);

  const [phase, setPhase] = React.useState<MascotPhase>('cooldown');
  const [entered, setEntered] = React.useState(false);
  const [exiting, setExiting] = React.useState(false);
  const [scene, setScene] = React.useState<DialogueScene | null>(null);
  const [lineIndex, setLineIndex] = React.useState(0);
  const [tick, setTick] = React.useState(0);
  const [poke, setPoke] = React.useState<{
    id: MascotId;
    text: string;
    emote: MascotEmote;
    seq: number;
  } | null>(null);

  const phaseTimerRef = React.useRef<number | null>(null);
  const enterTimerRef = React.useRef<number | null>(null);
  const pokeTimerRef = React.useRef<number | null>(null);
  const seenIdsRef = React.useRef<Set<string>>(new Set());
  const lastSceneIdRef = React.useRef<string | null>(null);
  const pokeSeqRef = React.useRef(0);
  const mutedRef = React.useRef(false);
  const runLinesRef = React.useRef<
    (activeScene: DialogueScene, idx: number) => void
  >(() => {});
  const startSceneRef = React.useRef<(force?: boolean) => void>(() => {});
  const scheduleNextRef = React.useRef<(delayMs: number) => void>(() => {});

  const clearTimers = React.useCallback(() => {
    if (phaseTimerRef.current !== null) {
      window.clearTimeout(phaseTimerRef.current);
      phaseTimerRef.current = null;
    }
    if (enterTimerRef.current !== null) {
      window.clearTimeout(enterTimerRef.current);
      enterTimerRef.current = null;
    }
  }, []);

  const clearPokeTimer = React.useCallback(() => {
    if (pokeTimerRef.current !== null) {
      window.clearTimeout(pokeTimerRef.current);
      pokeTimerRef.current = null;
    }
  }, []);

  const runLines = React.useCallback(
    (activeScene: DialogueScene, idx: number) => {
      const line = activeScene.lines[idx];
      if (!line) {
        // Farewell phase
        setPhase('farewell');
        phaseTimerRef.current = window.setTimeout(() => {
          phaseTimerRef.current = null;
          setPhase('walking-out');
          setExiting(true);
          const outMs = reducedMotionRef.current ? REDUCED_FADE_MS : WALK_OUT_MS;
          phaseTimerRef.current = window.setTimeout(() => {
            phaseTimerRef.current = null;
            setScene(null);
            setEntered(false);
            setExiting(false);
            setPhase(mutedRef.current ? 'muted' : 'cooldown');
            if (!mutedRef.current) {
              scheduleNextRef.current(randomCooldownMs());
            }
          }, outMs);
        }, FAREWELL_MS);
        return;
      }

      setPhase('talking');
      setLineIndex(idx);
      const holdMs = reducedMotionRef.current
        ? 4_200
        : Math.max(4_200, line.text.length * 28 + 3_600);

      phaseTimerRef.current = window.setTimeout(() => {
        phaseTimerRef.current = null;
        runLinesRef.current(activeScene, idx + 1);
      }, holdMs);
    },
    []
  );

  const scheduleNext = React.useCallback(
    (delayMs: number) => {
      clearTimers();
      if (isContactRouteRef.current) {
        setPhase('cooldown');
        return;
      }
      if (mutedRef.current) {
        setPhase('muted');
        return;
      }
      setPhase('cooldown');
      phaseTimerRef.current = window.setTimeout(() => {
        phaseTimerRef.current = null;
        startSceneRef.current(false);
      }, delayMs);
    },
    [clearTimers]
  );

  const startScene = React.useCallback(
    (force = false) => {
      clearTimers();
      if (isContactRouteRef.current) {
        setPhase('cooldown');
        return;
      }
      if (mutedRef.current && !force) {
        setPhase('muted');
        return;
      }
      if (document.visibilityState === 'hidden') {
        setPhase('cooldown');
        return;
      }
      if (!force && document.querySelector('[role="dialog"]')) {
        scheduleNext(DIALOG_DEFER_MS);
        return;
      }

      const context = resolveMascotRouteContext(pathnameRef.current);
      const nextScene = pickDialogueScene(
        localeRef.current,
        context,
        seenIdsRef.current,
        lastSceneIdRef.current
      );
      seenIdsRef.current.add(nextScene.id);
      lastSceneIdRef.current = nextScene.id;

      setScene(nextScene);
      setLineIndex(0);
      setExiting(false);
      setEntered(false);
      setPhase('walking-in');

      // Defer transform end-state slightly so CSS transition runs smoothly
      enterTimerRef.current = window.setTimeout(() => {
        enterTimerRef.current = null;
        setEntered(true);
      }, 30);

      const walkMs = reducedMotionRef.current ? REDUCED_FADE_MS : WALK_IN_MS;
      phaseTimerRef.current = window.setTimeout(() => {
        phaseTimerRef.current = null;
        runLines(nextScene, 0);
      }, walkMs);
    },
    [clearTimers, runLines, scheduleNext]
  );

  React.useEffect(() => {
    runLinesRef.current = runLines;
    startSceneRef.current = startScene;
    scheduleNextRef.current = scheduleNext;
  }, [runLines, startScene, scheduleNext]);

  // Listen to prefers-reduced-motion
  React.useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      reducedMotionRef.current = mq.matches;
      setReducedMotion(mq.matches);
    };
    const bootTimer = window.setTimeout(sync, 0);
    mq.addEventListener('change', sync);
    return () => {
      window.clearTimeout(bootTimer);
      mq.removeEventListener('change', sync);
    };
  }, []);

  // Boot + Control Event + Visibility pause/resume
  React.useEffect(() => {
    const muteUser = () => {
      mutedRef.current = true;
      writeMutedFlag(true);
      clearTimers();
      clearPokeTimer();
      setPoke(null);
      setScene(null);
      setEntered(false);
      setExiting(false);
      setPhase('muted');
    };

    const handleAction = (action: MascotsControlAction) => {
      if (action === 'off') {
        muteUser();
        return;
      }
      mutedRef.current = false;
      writeMutedFlag(false);
      if (action === 'summon') {
        startSceneRef.current(true);
        return;
      }
      // action === 'on'
      scheduleNextRef.current(INITIAL_DELAY_MS / 2);
    };

    mutedRef.current = readMutedFlag();

    let bootTimer: number | null = null;

    const onControlEvent = (event: Event) => {
      const detail = (event as CustomEvent<MascotsControlAction>).detail;
      if (detail === 'summon' || detail === 'on' || detail === 'off') {
        bootHandledRef.current = true;
        initialActionRef.current = null;
        if (bootTimer !== null) {
          window.clearTimeout(bootTimer);
          bootTimer = null;
        }
        handleAction(detail);
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        clearTimers();
        clearPokeTimer();
        setPoke(null);
        setScene(null);
        setEntered(false);
        setExiting(false);
        if (!mutedRef.current) {
          setPhase('cooldown');
        }
      } else if (!mutedRef.current && phaseTimerRef.current === null) {
        scheduleNextRef.current(INITIAL_DELAY_MS);
      }
    };

    window.addEventListener(MASCOTS_CONTROL_EVENT, onControlEvent);
    document.addEventListener('visibilitychange', onVisibility);
    onReadyStateChangeRef.current?.(true);

    // Defer initial boot to avoid synchronous setState in effect
    bootTimer = window.setTimeout(() => {
      bootTimer = null;
      if (bootHandledRef.current) return;
      bootHandledRef.current = true;
      const pendingAction = initialActionRef.current;
      initialActionRef.current = null;
      if (pendingAction) {
        handleAction(pendingAction);
      } else if (readMutedFlag()) {
        mutedRef.current = true;
        clearTimers();
        setPhase('muted');
      } else {
        scheduleNextRef.current(INITIAL_DELAY_MS);
      }
    }, 0);

    return () => {
      onReadyStateChangeRef.current?.(false);
      if (bootTimer !== null) {
        window.clearTimeout(bootTimer);
      }
      clearTimers();
      clearPokeTimer();
      window.removeEventListener(MASCOTS_CONTROL_EVENT, onControlEvent);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [clearTimers, clearPokeTimer]);

  // Hide immediately on /iletisim (contact route uses inline chat companions)
  const prevIsContactRef = React.useRef(isContactRoute);
  React.useEffect(() => {
    const wasContact = prevIsContactRef.current;
    prevIsContactRef.current = isContactRoute;
    if (isContactRoute) {
      clearTimers();
      clearPokeTimer();
      const resetTimer = window.setTimeout(() => {
        setPoke(null);
        setScene(null);
        setEntered(false);
        setExiting(false);
        setPhase((prev) => (prev === 'muted' ? 'muted' : 'cooldown'));
      }, 0);
      return () => window.clearTimeout(resetTimer);
    } else if (wasContact && !mutedRef.current && bootHandledRef.current) {
      scheduleNextRef.current(INITIAL_DELAY_MS);
    }
  }, [isContactRoute, clearTimers, clearPokeTimer]);

  // Single 100ms (10 FPS) sprite frame interval strictly while visible & active
  const isAnimatingSprites =
    !isContactRoute && phase !== 'cooldown' && phase !== 'muted' && !reducedMotion;

  React.useEffect(() => {
    if (!isAnimatingSprites) return;
    const interval = window.setInterval(() => {
      setTick((prev) => prev + 1);
    }, SPRITE_TICK_MS);
    return () => window.clearInterval(interval);
  }, [isAnimatingSprites]);

  const handleDismiss = React.useCallback(() => {
    mutedRef.current = true;
    writeMutedFlag(true);
    clearTimers();
    clearPokeTimer();
    setPoke(null);
    setScene(null);
    setEntered(false);
    setExiting(false);
    setPhase('muted');
  }, [clearTimers, clearPokeTimer]);

  const handlePoke = (id: MascotId) => {
    const reactions = POKE_REACTIONS[locale][id];
    const text =
      reactions[Math.floor(Math.random() * reactions.length)] ?? reactions[0]!;
    const emote: MascotEmote = id === 'bit' ? 'spark' : 'heart';
    pokeSeqRef.current += 1;
    setPoke({ id, text, emote, seq: pokeSeqRef.current });
    clearPokeTimer();
    pokeTimerRef.current = window.setTimeout(() => {
      pokeTimerRef.current = null;
      setPoke(null);
    }, POKE_DURATION_MS);
  };

  // Zero DOM load when resting, muted, or on /iletisim contact route
  if (isContactRoute || phase === 'cooldown' || phase === 'muted') {
    return null;
  }

  const currentLine =
    phase === 'talking' && scene ? (scene.lines[lineIndex] ?? null) : null;

  const resolveFrame = (id: MascotId): MascotAnimFrame => {
    if (reducedMotion) {
      if (poke?.id === id || phase === 'farewell') return 'happy-0';
      if (currentLine?.speaker === id) return 'talk-1';
      return 'idle-0';
    }
    if (poke?.id === id || phase === 'farewell') {
      return tick % 4 < 2 ? 'happy-0' : 'happy-1';
    }
    if (phase === 'walking-in' || phase === 'walking-out') {
      const idx = (tick + (id === 'byte' ? 2 : 0)) % 6;
      return `walk-${idx}` as MascotAnimFrame;
    }
    if (currentLine?.speaker === id) {
      return `talk-${tick % 4}` as MascotAnimFrame;
    }
    const blinkTick = (tick + (id === 'byte' ? 13 : 0)) % 34;
    if (blinkTick === 0 || blinkTick === 1) {
      return 'blink';
    }
    return `idle-${Math.floor(tick / 3) % 4}` as MascotAnimFrame;
  };

  const bitFacing: 'left' | 'right' = phase === 'walking-out' ? 'left' : 'right';
  const byteFacing: 'left' | 'right' = phase === 'walking-out' ? 'right' : 'left';

  const bitTransform = reducedMotion
    ? 'translate3d(0, 0, 0)'
    : !entered || exiting
      ? 'translate3d(-55vw, 0, 0)'
      : 'translate3d(0, 0, 0)';

  const byteTransform = reducedMotion
    ? 'translate3d(0, 0, 0)'
    : !entered || exiting
      ? 'translate3d(55vw, 0, 0)'
      : 'translate3d(0, 0, 0)';

  const stageOpacity = reducedMotion ? (entered && !exiting ? 1 : 0) : 1;

  const bitEmote: MascotEmote | null =
    poke?.id === 'bit'
      ? poke.emote
      : phase === 'farewell'
        ? 'wave'
        : currentLine?.speaker === 'bit'
          ? (currentLine.emote ?? null)
          : null;

  const byteEmote: MascotEmote | null =
    poke?.id === 'byte'
      ? poke.emote
      : phase === 'farewell'
        ? 'heart'
        : currentLine?.speaker === 'byte'
          ? (currentLine.emote ?? null)
          : null;

  const transitionStyle = reducedMotion
    ? `opacity ${REDUCED_FADE_MS}ms ease-out`
    : phase === 'walking-out'
      ? `transform ${WALK_OUT_MS}ms cubic-bezier(0.4, 0, 0.2, 1)`
      : `transform ${WALK_IN_MS}ms cubic-bezier(0.16, 1, 0.3, 1)`;

  return (
    <aside
      aria-label={locale === 'tr' ? 'BIT ve BYTE maskot sahnesi' : 'BIT and BYTE mascot stage'}
      className="no-print pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center overflow-x-clip pb-1.5 sm:pb-2"
      style={{
        opacity: stageOpacity,
        transition: reducedMotion ? transitionStyle : undefined,
      }}
    >
      <div className="flex flex-col items-center">
        {currentLine && scene ? (
          <div className="mb-1.5 flex justify-center">
            <PixelSpeechBubble
              key={`${scene.id}-${lineIndex}`}
              speaker={currentLine.speaker}
              text={currentLine.text}
              locale={locale}
              reducedMotion={reducedMotion}
              onDismiss={handleDismiss}
            />
          </div>
        ) : null}

        <div className="flex items-end justify-center gap-8 sm:gap-14">
          {/* BIT — Cyber Maintenance Robot */}
          <div
            className="relative flex flex-col items-center"
            style={{
              transform: bitTransform,
              transition: reducedMotion ? undefined : transitionStyle,
            }}
          >
            {bitEmote ? (
              <div
                key={
                  poke?.id === 'bit'
                    ? `bit-poke-${poke.seq}`
                    : `bit-${phase}-${lineIndex}`
                }
                className="mascot-emote pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 flex flex-col items-center gap-0.5"
              >
                {poke?.id === 'bit' ? (
                  <span className="whitespace-nowrap rounded-[1px] border border-[#ff4d00]/70 bg-[#121316]/95 px-1.5 py-0.5 font-mono text-[9px] text-[#f0ede6]">
                    {poke.text}
                  </span>
                ) : null}
                <PixelEmote emote={bitEmote} />
              </div>
            ) : null}
            <button
              type="button"
              onClick={() => handlePoke('bit')}
              aria-label={
                locale === 'tr' ? 'BIT robotuna tıkla' : 'Poke BIT the robot'
              }
              className={cn(
                'pointer-events-auto cursor-pointer rounded-[2px] p-0.5 transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff4d00]',
                poke?.id === 'bit' && '-translate-y-1.5'
              )}
            >
              <BitSprite frame={resolveFrame('bit')} facing={bitFacing} />
            </button>
          </div>

          {/* BYTE — Pixel Cat */}
          <div
            className="relative flex flex-col items-center"
            style={{
              transform: byteTransform,
              transition: reducedMotion ? undefined : transitionStyle,
            }}
          >
            {byteEmote ? (
              <div
                key={
                  poke?.id === 'byte'
                    ? `byte-poke-${poke.seq}`
                    : `byte-${phase}-${lineIndex}`
                }
                className="mascot-emote pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 flex flex-col items-center gap-0.5"
              >
                {poke?.id === 'byte' ? (
                  <span className="whitespace-nowrap rounded-[1px] border border-[#ff4d00]/70 bg-[#121316]/95 px-1.5 py-0.5 font-mono text-[9px] text-[#f0ede6]">
                    {poke.text}
                  </span>
                ) : null}
                <PixelEmote emote={byteEmote} />
              </div>
            ) : null}
            <button
              type="button"
              onClick={() => handlePoke('byte')}
              aria-label={
                locale === 'tr' ? 'BYTE kedisine tıkla' : 'Poke BYTE the cat'
              }
              className={cn(
                'pointer-events-auto cursor-pointer rounded-[2px] p-0.5 transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff4d00]',
                poke?.id === 'byte' && '-translate-y-1.5'
              )}
            >
              <ByteSprite frame={resolveFrame('byte')} facing={byteFacing} />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
