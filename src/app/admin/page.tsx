import Link from 'next/link';
import { Lock, ShieldAlert } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { Button } from '@/components/ui/button';
import { HardwareModule } from '@/components/ui/hardware-module';

const PLACEHOLDER_STATS = [
  { label: 'Yayınlanan Proje', value: '—' },
  { label: 'Blog & Haber', value: '—' },
  { label: 'Günlük Kaydı', value: '—' },
  { label: 'İletişim Mesajı', value: '—' },
];

export default function AdminOverviewPage() {
  return (
    <AdminShell activePath="/admin">
      <div className="space-y-8">
        <header className="border-b border-[#f0ede6]/12 pb-6">
          <p className="font-mono text-xs tracking-[0.16em] text-[#ff4d00] uppercase">
            {'ADMIN // LOCKED'}
          </p>
          <h1 className="font-display mt-2 text-3xl font-semibold tracking-[-0.03em] text-[#f0ede6] uppercase">
            Yönetim Paneli İskeleti
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#8a8984]">
            Bu alan Supabase Auth oturum doğrulaması bağlanana kadar fail-closed
            durumdadır. Gerçek veritabanı veya iletişim mesajı sorgusu çalıştırılmaz.
          </p>
        </header>

        <HardwareModule
          tone="chassis"
          className="flex flex-col gap-4 border-[#ff4d00]/50 p-6 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#ff4d00]" />
            <div className="space-y-1">
              <p className="text-sm font-medium text-[#f0ede6]">
                Kimlik doğrulama katmanı bağlı değil (HTTP 401)
              </p>
              <p className="text-xs leading-relaxed text-[#8a8984]">
                Tüm admin Server Action çağrıları koşulsuz olarak reddedilir.
              </p>
            </div>
          </div>
          <Button asChild variant="secondary" size="sm">
            <Link href="/admin/login">
              <Lock className="h-3.5 w-3.5" />
              <span>Giriş iskeleti</span>
            </Link>
          </Button>
        </HardwareModule>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {PLACEHOLDER_STATS.map((stat) => (
            <HardwareModule key={stat.label} tone="chassis" className="p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#8a8984]">
                {stat.label}
              </p>
              <p className="mt-2 font-mono text-3xl font-semibold text-[#f0ede6]">
                {stat.value}
              </p>
            </HardwareModule>
          ))}
        </section>
      </div>
    </AdminShell>
  );
}
