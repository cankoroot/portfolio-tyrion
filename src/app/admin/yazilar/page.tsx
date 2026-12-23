import Link from 'next/link';
import { Database, Lock } from 'lucide-react';
import {
  AdminPostsClient,
  type AdminPostRow,
} from '@/components/admin/AdminPostsClient';
import { AdminShell } from '@/components/admin/AdminShell';
import { Button } from '@/components/ui/button';
import { HardwareModule } from '@/components/ui/hardware-module';
import { getAdminAuthContext } from '@/lib/admin-auth';
import { formatSafeDbError, getPrismaClient } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminPostsPage() {
  const auth = await getAdminAuthContext();

  if (!auth.authorized) {
    return (
      <AdminShell activePath="/admin/yazilar" authMode={auth.mode}>
        <HardwareModule
          tone="chassis"
          className="mx-auto flex max-w-lg flex-col items-center justify-center px-6 py-16 text-center"
        >
          <Lock className="h-6 w-6 text-[#ff4d00]" />
          <h1 className="font-display mt-4 text-xl font-semibold text-[#f0ede6] uppercase">
            Yetkisiz Erişim (HTTP 401)
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#8a8984]">
            Yazı ve haber düzenleme ekranı yalnızca doğrulanmış yönetici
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
        activePath="/admin/yazilar"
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
              Yazı ve haber kayıtları yüklenemedi. Ortam bağlantısını kontrol edin.
            </p>
          </div>
        </HardwareModule>
      </AdminShell>
    );
  }

  let posts: Awaited<ReturnType<typeof prisma.post.findMany>> = [];
  let dbFailed = false;

  try {
    posts = await prisma.post.findMany({
      orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
    });
  } catch (err) {
    dbFailed = true;
    console.error(
      '[admin/yazilar] Database query failed:',
      formatSafeDbError(err)
    );
  }

  if (dbFailed) {
    return (
      <AdminShell
        activePath="/admin/yazilar"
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
                Yazı ve haber kayıtları şu anda yüklenemedi. Bağlantı ayarlarını
                kontrol edip tekrar deneyin.
              </p>
            </div>
          </div>
          <Button asChild variant="secondary" size="sm">
            <Link href="/admin/yazilar" prefetch={false}>
              Tekrar Dene
            </Link>
          </Button>
        </HardwareModule>
      </AdminShell>
    );
  }

  const rows: AdminPostRow[] = posts.map((row) => ({
    id: row.id,
    slug: row.slug,
    titleTr: row.titleTr,
    titleEn: row.titleEn,
    excerptTr: row.excerptTr,
    excerptEn: row.excerptEn,
    contentTr: row.contentTr,
    contentEn: row.contentEn,
    type: row.type,
    tags: row.tags,
    readingTimeMin: row.readingTimeMin,
    sourceName: row.sourceName,
    sourceUrl: row.sourceUrl,
    playgroundPreset: row.playgroundPreset,
    featured: row.featured,
    published: row.published,
    publishedAt: row.publishedAt?.toISOString() ?? null,
  }));

  return (
    <AdminShell
      activePath="/admin/yazilar"
      authMode={auth.mode}
      adminEmail={auth.email}
    >
      <AdminPostsClient initialPosts={rows} />
    </AdminShell>
  );
}
