'use client';

import { TerminalErrorShell } from '@/components/lab/TerminalErrorShell';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <TerminalErrorShell
      code="500"
      eyebrow="ERR // 0x500"
      title="BEKLENMEYEN ÇALIŞMA HATASI"
      description="Bu görünüm işlenirken beklenmeyen bir hata oluştu. Lütfen yeniden deneyin veya ana dizine dönün."
      digest={error.digest}
      onRetry={reset}
    />
  );
}
