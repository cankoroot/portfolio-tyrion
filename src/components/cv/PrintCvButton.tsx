'use client';

import { Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function PrintCvButton({ label }: { label: string }) {
  return (
    <Button
      type="button"
      variant="primary"
      size="sm"
      className="no-print"
      onClick={() => window.print()}
    >
      <Printer className="h-3.5 w-3.5" />
      <span>{label}</span>
    </Button>
  );
}
