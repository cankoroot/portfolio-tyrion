'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RotateCcw, Terminal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HardwareModule } from '@/components/ui/hardware-module';
import { isSafeInternalPath } from '@/lib/utils';

const ALLOWED_ROUTES: Record<string, string> = {
  '/': '/tr',
  '/tr': '/tr',
  '/en': '/en',
  '/projeler': '/tr/projeler',
  '/blog': '/tr/blog',
  '/gunluk': '/tr/gunluk',
  '/cv': '/tr/cv',
  '/iletisim': '/tr/iletisim',
  '/gizlilik': '/tr/gizlilik',
};

export interface TerminalErrorShellProps {
  code: '404' | '500';
  eyebrow: string;
  title: string;
  description: string;
  digest?: string;
  onRetry?: () => void;
}

export function TerminalErrorShell({
  code,
  eyebrow,
  title,
  description,
  digest,
  onRetry,
}: TerminalErrorShellProps) {
  const router = useRouter();
  const [command, setCommand] = React.useState('');
  const [feedback, setFeedback] = React.useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = command.trim().toLowerCase();
    setCommand('');

    if (!trimmed) return;
    if (trimmed === 'ls') {
      setFeedback('/  /projeler  /blog  /gunluk  /cv  /iletisim  /gizlilik');
      return;
    }
    if (trimmed.startsWith('cd ')) {
      const target = trimmed.slice(3).trim();
      const mapped = Object.hasOwn(ALLOWED_ROUTES, target)
        ? ALLOWED_ROUTES[target]
        : null;
      if (mapped && isSafeInternalPath(mapped)) {
        router.push(mapped);
        return;
      }
      setFeedback('ERR: Unknown or restricted public path. Try "cd /" or "ls".');
      return;
    }
    setFeedback('Commands: ls, cd /, cd /projeler, cd /blog, cd /cv, cd /iletisim');
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-[#0a0b0c] px-4 py-24 sm:px-6">
      <div className="blueprint-grid pointer-events-none fixed inset-0 opacity-60" />
      <HardwareModule
        tone="chassis"
        className="relative z-10 w-full max-w-xl overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-[#f0ede6]/12 bg-[#121316] px-5 py-3">
          <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.16em] text-[#ff4d00] uppercase">
            <Terminal className="h-3.5 w-3.5" />
            <span>{eyebrow}</span>
          </div>
          <span className="font-mono text-[10px] text-[#8a8984]">
            {`STATUS ${code}`}
          </span>
        </div>

        <div className="space-y-5 p-6 sm:p-8">
          <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#f0ede6] uppercase sm:text-4xl">
            {title}
          </h1>
          <p className="text-sm leading-relaxed text-[#8a8984]">{description}</p>

          {digest ? (
            <p className="rounded-[2px] border border-[#f0ede6]/12 bg-[#0a0b0c] px-3 py-1.5 font-mono text-[11px] text-[#8a8984]">
              {`DIGEST: ${digest}`}
            </p>
          ) : null}

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 rounded-[2px] border border-[#f0ede6]/16 bg-[#0a0b0c] px-3 py-2"
          >
            <span className="font-mono text-xs font-semibold text-[#ff4d00]">
              cankoroot$
            </span>
            <input
              type="text"
              value={command}
              onChange={(event) => setCommand(event.target.value)}
              placeholder="cd /  |  ls"
              maxLength={120}
              aria-label="Terminal command"
              spellCheck={false}
              autoComplete="off"
              className="w-full bg-transparent font-mono text-xs text-[#f0ede6] placeholder:text-[#8a8984]/70 focus:outline-none"
            />
          </form>

          {feedback ? (
            <p className="font-mono text-[11px] text-[#f0ede6]/80">{feedback}</p>
          ) : null}

          <div className="flex flex-wrap gap-3 pt-2">
            {onRetry ? (
              <Button type="button" variant="primary" size="sm" onClick={onRetry}>
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Yeniden dene / Retry</span>
              </Button>
            ) : null}
            <Button asChild variant={onRetry ? 'secondary' : 'primary'} size="sm">
              <Link href="/tr">
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Türkçe Ana Sayfa</span>
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/en">English Home</Link>
            </Button>
          </div>
        </div>
      </HardwareModule>
    </main>
  );
}
