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
import { formatSafeDbError, getPrismaClient } from '@/lib/db';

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

  let projects: Awaited<ReturnType<typeof prisma.project.findMany>> = [];
  let dbFailed = false;

  try {
    projects = await prisma.project.findMany({
      orderBy: [{ sortOrder: 'asc' }, { year: 'desc' }],
    });
  } catch (err) {
    dbFailed = true;
    console.error(
      '[admin/projeler] Database query failed:',
      formatSafeDbError(err)
    );
  }

  if (dbFailed) {
    return (
      <AdminShell
        activePath="/admin/projeler"
        authMode={auth.mode}
        adminEmail={auth.email}
      >
        <HardwareModule
          tone="chassis"
          className="flex flex-col items-start justify-between gap-4 border-[#ff4d00]/50 p-6 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <Database className="mt-0.5 h-5 w-5 shrink-0 text-[#ff4d00]" />
            <div>
              <p className="text-sm font-medium text-[#f0ede6]">
                Veritabanı sorgusu geçici olarak başarısız oldu
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#8a8984]">
                Proje kayıtları şu anda yüklenemedi. Bağlantı ayarlarını kontrol
                edip tekrar deneyin.
              </p>
            </div>
          </div>
          <Button asChild variant="secondary" size="sm">
            <Link href="/admin/projeler" prefetch={false}>
              Tekrar Dene
            </Link>
          </Button>
        </HardwareModule>
      </AdminShell>
    );
  }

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
    whyIBuiltItTr: row.whyIBuiltItTr,
    whyIBuiltItEn: row.whyIBuiltItEn,
    stickerEnabled: row.stickerEnabled,
    stickerText: row.stickerText,
    stickerColor:
      row.stickerColor === 'signal' ||
      row.stickerColor === 'amber' ||
      row.stickerColor === 'bone' ||
      row.stickerColor === 'emerald'
        ? row.stickerColor
        : 'amber',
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
