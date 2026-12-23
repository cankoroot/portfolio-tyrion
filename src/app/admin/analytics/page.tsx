import Link from 'next/link';
import { Lock } from 'lucide-react';
import { AdminAnalyticsClient } from '@/components/admin/AdminAnalyticsClient';
import { AdminShell } from '@/components/admin/AdminShell';
import { Button } from '@/components/ui/button';
import { HardwareModule } from '@/components/ui/hardware-module';
import { getAdminAuthContext } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

export default async function AdminAnalyticsPage() {
  const auth = await getAdminAuthContext();

  if (!auth.authorized) {
    return (
      <AdminShell activePath="/admin/analytics" authMode={auth.mode}>
        <HardwareModule
          tone="chassis"
          className="mx-auto flex max-w-lg flex-col items-center justify-center px-6 py-16 text-center"
        >
          <Lock className="h-6 w-6 text-[#ff4d00]" />
          <h1 className="font-display mt-4 text-xl font-semibold text-[#f0ede6] uppercase">
            Yetkisiz Erişim (HTTP 401)
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#8a8984]">
            Site telemetri ve anonim içerik metrikleri yalnızca yetkili yönetici
            oturumuna açıktır. Görüntülemek için giriş yapmalısınız.
          </p>
          <div className="mt-6">
            <Button asChild variant="primary" size="sm">
              <Link href="/admin/login">Giriş Ekranına Git</Link>
            </Button>
          </div>
        </HardwareModule>
      </AdminShell>
    );
  }

  return (
    <AdminShell
      activePath="/admin/analytics"
      authMode={auth.mode}
      adminEmail={auth.email}
    >
      <AdminAnalyticsClient mode={auth.mode === 'demo' ? 'demo' : 'supabase'} />
    </AdminShell>
  );
}
