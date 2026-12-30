'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import * as Dialog from '@radix-ui/react-dialog';
import { Terminal, X } from 'lucide-react';
import { getDictionary, localizeHref } from '@/lib/i18n';
import { SITE_CONFIG } from '@/lib/site-config';
import { isSafeInternalPath } from '@/lib/utils';
import type { Locale, TerminalCustomCommand } from '@/types/content';
import { dispatchMascotsControl } from '@/components/mascots/mascot-events';
import { dispatchTogglePerfHud } from './PerfHud';

export const OPEN_TERMINAL_EVENT = 'cankoroot:open-terminal';

export function dispatchOpenTerminal(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_TERMINAL_EVENT));
  }
}

interface LogEntry {
  id: number;
  kind: 'cmd' | 'out' | 'err';
  text: string;
}

const PUBLIC_ROUTES = [
  '/',
  '/projeler',
  '/blog',
  '/gunluk',
  '/cv',
  '/iletisim',
  '/gizlilik',
] as const;

const COMMANDS = [
  'help',
  'whoami',
  'ls',
  'cd',
  'chat',
  'perf',
  'vitals',
  'mascots',
  'clear',
  'exit',
] as const;

const ALLOWED_CD_MAP: Record<string, string> = {
  '/': '/',
  '~': '/',
  home: '/',
  '/projeler': '/projeler',
  projeler: '/projeler',
  projects: '/projeler',
  '/blog': '/blog',
  blog: '/blog',
  writing: '/blog',
  '/gunluk': '/gunluk',
  gunluk: '/gunluk',
  changelog: '/gunluk',
  '/cv': '/cv',
  cv: '/cv',
  '/iletisim': '/iletisim',
  iletisim: '/iletisim',
  contact: '/iletisim',
  '/gizlilik': '/gizlilik',
  gizlilik: '/gizlilik',
  privacy: '/gizlilik',
};

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      'input, textarea, select, [contenteditable="true"], [role="dialog"]'
    )
  );
}

export function TerminalOverlay({
  locale,
  customCommands = [],
}: {
  locale: Locale;
  customCommands?: TerminalCustomCommand[];
}) {
  const router = useRouter();
  const dict = getDictionary(locale).lab.terminal;

  const activeCustomMap = React.useMemo(() => {
    const map = new Map<string, TerminalCustomCommand>();
    for (const item of customCommands) {
      if (item.enabled && item.command.trim()) {
        map.set(item.command.trim().toLowerCase(), item);
      }
    }
    return map;
  }, [customCommands]);

  const availableCommands = React.useMemo(() => {
    const set = new Set<string>(COMMANDS);
    for (const cmd of activeCustomMap.keys()) {
      set.add(cmd);
    }
    return Array.from(set);
  }, [activeCustomMap]);

  const [open, setOpen] = React.useState(false);
  const [input, setInput] = React.useState('');
  const [history, setHistory] = React.useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = React.useState<number | null>(null);
  const nextIdRef = React.useRef(2);
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const scrollRef = React.useRef<HTMLDivElement | null>(null);

  const [logs, setLogs] = React.useState<LogEntry[]>([
    {
      id: 1,
      kind: 'out',
      text: `${SITE_CONFIG.handle} shell ready — type "help" for available commands.`,
    },
  ]);

  const appendLog = React.useCallback((kind: LogEntry['kind'], text: string) => {
    const id = nextIdRef.current;
    nextIdRef.current += 1;
    setLogs((prev) => [...prev.slice(-80), { id, kind, text }]);
  }, []);

  React.useEffect(() => {
    const onExternalOpen = () => setOpen(true);

    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === '`') {
        event.preventDefault();
        setOpen((prev) => !prev);
        return;
      }

      if (
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        !event.shiftKey &&
        event.key.toLowerCase() === 't' &&
        !isEditableTarget(event.target) &&
        !document.querySelector('[role="dialog"]')
      ) {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    };

    window.addEventListener(OPEN_TERMINAL_EVENT, onExternalOpen);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener(OPEN_TERMINAL_EVENT, onExternalOpen);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  React.useEffect(() => {
    if (!open) return;
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 15);
    return () => window.clearTimeout(focusTimer);
  }, [open]);

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, open]);

  const execute = (raw: string) => {
    const trimmed = raw.trim().slice(0, 200);
    if (!trimmed) return;

    setHistory((prev) => [...prev.slice(-30), trimmed]);
    setHistoryIndex(null);
    appendLog('cmd', `$ ${trimmed}`);

    const [cmdRaw, ...rest] = trimmed.split(/\s+/);
    const cmd = (cmdRaw ?? '').toLowerCase();
    const arg = (rest[0] ?? '').toLowerCase();

    switch (cmd) {
      case 'help': {
        const extraLines = Array.from(activeCustomMap.values())
          .filter((item) => item.command !== 'whoami')
          .map((item) => {
            const desc =
              locale === 'tr'
                ? item.descriptionTr || 'özel komut'
                : item.descriptionEn || item.descriptionTr || 'custom command';
            return `  ${item.command.padEnd(11, ' ')} — ${desc}`;
          });
        const whoamiDesc =
          locale === 'tr'
            ? activeCustomMap.get('whoami')?.descriptionTr || 'public profile summary'
            : activeCustomMap.get('whoami')?.descriptionEn ||
              activeCustomMap.get('whoami')?.descriptionTr ||
              'public profile summary';
        appendLog(
          'out',
          [
            'Commands:',
            '  help        — list available commands',
            `  whoami      — ${whoamiDesc}`,
            ...extraLines,
            '  ls          — list public routes',
            '  cd <route>  — navigate (e.g. cd /projeler, cd /cv)',
            '  chat        — open direct human live chat',
            '  perf        — toggle client-side telemetry HUD (alias: vitals)',
            '  mascots     — summon or toggle pixel mascots (mascots [on|off])',
            '  clear       — clear terminal output',
            '  exit        — close terminal',
          ].join('\n')
        );
        return;
      }

      case 'whoami': {
        const override = activeCustomMap.get('whoami');
        if (override) {
          const text =
            locale === 'tr'
              ? override.responseTr
              : override.responseEn.trim() || override.responseTr;
          appendLog('out', text);
          return;
        }
        appendLog(
          'out',
          `${SITE_CONFIG.name}\n${SITE_CONFIG.role[locale]}\n${SITE_CONFIG.location} · ${SITE_CONFIG.email}`
        );
        return;
      }

      case 'ls':
        appendLog('out', PUBLIC_ROUTES.join('   '));
        return;

      case 'chat': {
        const href = localizeHref(locale, '/iletisim#live-chat');
        if (isSafeInternalPath(href)) {
          appendLog('out', `→ ${href}`);
          setOpen(false);
          router.push(href);
        }
        return;
      }

      case 'cd': {
        const target = Object.hasOwn(ALLOWED_CD_MAP, arg)
          ? ALLOWED_CD_MAP[arg]
          : null;
        if (!target) {
          appendLog('err', `${dict.blockedPath} (${PUBLIC_ROUTES.join(', ')})`);
          return;
        }
        const href = localizeHref(locale, target);
        if (isSafeInternalPath(href)) {
          appendLog('out', `→ ${href}`);
          setOpen(false);
          router.push(href);
        }
        return;
      }

      case 'perf':
      case 'vitals':
        dispatchTogglePerfHud();
        appendLog('out', 'PERF // telemetry HUD toggled.');
        return;

      case 'mascots':
        if (arg === 'off') {
          dispatchMascotsControl('off');
          appendLog('out', 'BIT & BYTE muted for this session.');
        } else if (arg === 'on') {
          dispatchMascotsControl('on');
          appendLog('out', 'BIT & BYTE enabled.');
        } else {
          dispatchMascotsControl('summon');
          appendLog('out', '→ Summoning BIT & BYTE...');
          setOpen(false);
        }
        return;

      case 'clear':
        setLogs([]);
        return;

      case 'exit':
      case 'quit':
        setOpen(false);
        return;

      default: {
        const custom = activeCustomMap.get(cmd);
        if (custom) {
          const text =
            locale === 'tr'
              ? custom.responseTr
              : custom.responseEn.trim() || custom.responseTr;
          appendLog('out', text);
          return;
        }
        appendLog('err', dict.unknownCommand);
      }
    }
  };

  const handleAutocomplete = () => {
    const trimmed = input.trimStart();
    if (!trimmed) return;

    if (trimmed.toLowerCase().startsWith('cd ')) {
      const partial = trimmed.slice(3).toLowerCase();
      const match = PUBLIC_ROUTES.find((route) =>
        route.toLowerCase().startsWith(partial)
      );
      if (match) {
        setInput(`cd ${match}`);
      }
      return;
    }

    const match = availableCommands.find((cmd) =>
      cmd.startsWith(trimmed.toLowerCase())
    );
    if (match) {
      setInput(match);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      handleAutocomplete();
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (history.length === 0) return;
      const nextIdx =
        historyIndex === null
          ? history.length - 1
          : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIdx);
      setInput(history[nextIdx] ?? '');
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (historyIndex === null) return;
      const nextIdx = historyIndex + 1;
      if (nextIdx >= history.length) {
        setHistoryIndex(null);
        setInput('');
      } else {
        setHistoryIndex(nextIdx);
        setInput(history[nextIdx] ?? '');
      }
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="no-print fixed inset-0 z-[74] bg-[#0a0b0c]/75 backdrop-blur-sm" />
        <Dialog.Content
          aria-describedby={undefined}
          data-lenis-prevent
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            inputRef.current?.focus();
          }}
          className="no-print fixed left-1/2 top-1/2 z-[75] flex max-h-[80vh] w-[min(94vw,672px)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[2px] border border-[#f0ede6]/25 bg-[#0a0b0c] shadow-2xl focus:outline-none"
        >
          <div className="flex items-center justify-between border-b border-[#f0ede6]/14 bg-[#121316] px-4 py-2.5">
            <Dialog.Title className="flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.14em] text-[#f0ede6] uppercase">
              <Terminal className="h-3.5 w-3.5 text-[#ff4d00]" />
              <span>{dict.title}</span>
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label={dict.close}
                className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] border border-[#f0ede6]/16 text-[#8a8984] transition-colors hover:border-[#ff4d00] hover:text-[#ff4d00]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </Dialog.Close>
          </div>

          <div
            ref={scrollRef}
            data-lenis-prevent
            className="flex-1 space-y-2 overflow-y-auto px-4 py-4 font-mono text-xs leading-relaxed"
          >
            {logs.map((entry) => (
              <pre
                key={entry.id}
                className={
                  entry.kind === 'cmd'
                    ? 'whitespace-pre-wrap text-[#ff4d00]'
                    : entry.kind === 'err'
                      ? 'whitespace-pre-wrap text-[#fca5a5]'
                      : 'whitespace-pre-wrap text-[#f0ede6]/88'
                }
              >
                {entry.text}
              </pre>
            ))}
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              execute(input);
              setInput('');
            }}
            className="flex items-center gap-2 border-t border-[#f0ede6]/14 bg-[#121316] px-4 py-3"
          >
            <span className="font-mono text-xs font-semibold text-[#ff4d00]">
              {`${SITE_CONFIG.handle}$`}
            </span>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={dict.placeholder}
              aria-label={dict.placeholder}
              maxLength={200}
              autoComplete="off"
              spellCheck={false}
              className="w-full bg-transparent font-mono text-xs text-[#f0ede6] placeholder:text-[#8a8984]/70 focus:outline-none"
            />
          </form>

          <div className="border-t border-[#f0ede6]/10 bg-[#0a0b0c] px-4 py-1.5 font-mono text-[10px] text-[#8a8984]">
            {dict.hint}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
