import Link from 'next/link';
import { Database, Lock } from 'lucide-react';
import {
  AdminProjectsClient,
  type AdminProjectRow,
} from '@/components/admin/AdminProjectsClient';
import { AdminShell } from '@/components/admin/AdminShell';
import { Button } from '@/components/ui/button';
import { HardwareModule } from '@/components/ui/hardware-module';
import { getAdminAuthContext } from '@/lib/admin-auth';
import { getPrismaClient } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminProjectsPage() {
  const auth = await getAdminAuthContext();

  if (!auth.authorized) {
    return (
      <AdminShell activePath="/admin/projeler" authMode={auth.mode}>
        <HardwareModule
          tone="chassis"
          className="mx-auto flex max-w-lg flex-col items-center justify-center px-6 py-16 text-center"
        >
          <Lock className="h-6 w-6 text-[#ff4d00]" />
          <h1 className="font-display mt-4 text-xl font-semibold text-[#f0ede6] uppercase">
            Yetkisiz Erişim (HTTP 401)
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#8a8984]">
            Proje kayıtları ve düzenleme araçları yalnızca yetkili yönetici
            oturumuna açıktır.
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

  const prisma = getPrismaClient();

  if (!prisma) {
    return (
      <AdminShell
        activePath="/admin/projeler"
        authMode={auth.mode}
        adminEmail={auth.email}
      >
        <HardwareModule
          tone="chassis"
          className="flex items-start gap-3 border-[#ff4d00]/50 p-6 text-sm text-[#f0ede6]"
        >
          <Database className="mt-0.5 h-5 w-5 shrink-0 text-[#ff4d00]" />
          <div>
            <p className="font-medium">Veritabanı bağlantısı kullanılamıyor</p>
            <p className="mt-1 text-xs text-[#8a8984]">
              Proje kayıtları yüklenemedi. Ortam bağlantısını kontrol edin.
            </p>
          </div>
        </HardwareModule>
      </AdminShell>
    );
  }

  const projects = await prisma.project.findMany({
    orderBy: [{ sortOrder: 'asc' }, { year: 'desc' }],
  });

  const rows: AdminProjectRow[] = projects.map((row) => ({
    id: row.id,
    slug: row.slug,
    titleTr: row.titleTr,
    titleEn: row.titleEn,
    taglineTr: row.taglineTr,
    taglineEn: row.taglineEn,
    summaryTr: row.summaryTr,
    summaryEn: row.summaryEn,
    architectureTr: row.architectureTr,
    architectureEn: row.architectureEn,
    highlightsTr: row.highlightsTr,
    highlightsEn: row.highlightsEn,
    category: row.category,
    techStack: row.techStack,
    coverImage: row.coverImage,
    liveUrl: row.liveUrl,
    githubUrl: row.githubUrl,
    year: row.year,
    status: row.status,
    architectureGraph: row.architectureGraph,
    playgroundPreset: row.playgroundPreset,
    featured: row.featured,
    published: row.published,
    sortOrder: row.sortOrder,
  }));

  return (
    <AdminShell
      activePath="/admin/projeler"
      authMode={auth.mode}
      adminEmail={auth.email}
    >
      <AdminProjectsClient initialProjects={rows} />
    </AdminShell>
  );
}
