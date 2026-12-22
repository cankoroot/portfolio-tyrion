import { Lock } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { HardwareModule } from '@/components/ui/hardware-module';

export default function AdminBlogPage() {
  return (
    <AdminShell activePath="/admin/blog">
      <div className="space-y-6">
        <header className="border-b border-[#f0ede6]/12 pb-5">
          <p className="font-mono text-xs tracking-[0.16em] text-[#ff4d00] uppercase">
            {'ADMIN // BLOG'}
          </p>
          <h1 className="font-display mt-2 text-2xl font-semibold tracking-[-0.025em] text-[#f0ede6] uppercase">
            Yazı & Haber Yönetimi
          </h1>
        </header>

        <HardwareModule
          tone="chassis"
          className="flex flex-col items-center justify-center px-6 py-16 text-center"
        >
          <Lock className="h-6 w-6 text-[#ff4d00]" />
          <p className="mt-4 text-sm font-medium text-[#f0ede6]">
            Tablo kilitli — Yetkilendirme bekleniyor (401)
          </p>
          <p className="mt-1.5 max-w-md text-xs text-[#8a8984]">
            Oturum doğrulaması olmadan içerik listesi veya taslak düzenleme
            aksiyonları yüklenmez.
          </p>
        </HardwareModule>
      </div>
    </AdminShell>
  );
}
