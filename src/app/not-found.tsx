import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HardwareModule } from '@/components/ui/hardware-module';

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center bg-[#0a0b0c] px-6 py-24">
      <div className="blueprint-grid pointer-events-none fixed inset-0 opacity-60" />
      <HardwareModule tone="chassis" className="relative z-10 max-w-lg p-8 sm:p-10">
        <p className="font-mono text-xs tracking-[0.18em] text-[#ff4d00] uppercase">
          {'404 // NOT FOUND'}
        </p>
        <h1 className="font-display mt-4 text-4xl font-semibold tracking-[-0.03em] text-[#f0ede6] uppercase">
          Sayfa bulunamadı
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#8a8984]">
          Aradığınız adres taşınmış veya kaldırılmış olabilir. The requested route
          could not be located.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild variant="primary">
            <Link href="/tr">
              <ArrowLeft className="h-4 w-4" />
              <span>Türkçe Ana Sayfa</span>
            </Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/en">English Home</Link>
          </Button>
        </div>
      </HardwareModule>
    </main>
  );
}
