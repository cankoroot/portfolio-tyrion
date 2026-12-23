import { TerminalErrorShell } from '@/components/lab/TerminalErrorShell';

export default function NotFound() {
  return (
    <TerminalErrorShell
      code="404"
      eyebrow="ERR // 0x404"
      title="ROTA BULUNAMADI"
      description="İstenen yol mevcut dizin ağacında yok, taşınmış veya kaldırılmış olabilir. The requested route could not be located."
    />
  );
}
