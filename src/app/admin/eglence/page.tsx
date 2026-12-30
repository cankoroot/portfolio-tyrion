import Link from 'next/link';
import { Database, Lock } from 'lucide-react';
import {
  AdminPlaygroundClient,
  type AdminQuoteRow,
  type AdminSideQuestRow,
} from '@/components/admin/AdminPlaygroundClient';
import { AdminShell } from '@/components/admin/AdminShell';
import { Button } from '@/components/ui/button';
import { HardwareModule } from '@/components/ui/hardware-module';
import { getAdminAuthContext } from '@/lib/admin-auth';
import {
  DEFAULT_SITE_CONFIG,
  normalizeSideQuestKind,
  sanitizeTerminalCommands,
} from '@/lib/default-site-config';
import { formatSafeDbError, getPrismaClient } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminPlaygroundPage() {
  const auth = await getAdminAuthContext();

  if (!auth.authorized) {
    return (
      <AdminShell activePath="/admin/eglence" authMode={auth.mode}>
        <HardwareModule
          tone="chassis"
          className="mx-auto flex max-w-lg flex-col items-center justify-center px-6 py-16 text-center"
        >
          <Lock className="h-6 w-6 text-[#ff4d00]" />
          <h1 className="font-display mt-4 text-xl font-semibold text-[#f0ede6] uppercase">
            Yetkisiz Erişim (HTTP 401)
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#8a8984]">
            Sözler, terminal komutları ve Side Quests yönetimi yalnızca yetkili
            yönetici oturumuna açıktır.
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
        activePath="/admin/eglence"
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
              Eğlence / Lab kayıtları yüklenemedi. Ortam bağlantısını kontrol
              edin.
            </p>
          </div>
        </HardwareModule>
      </AdminShell>
    );
  }

  let siteConfig: Awaited<ReturnType<typeof prisma.siteConfig.findUnique>> = null;
  let quotes: Awaited<ReturnType<typeof prisma.siteQuote.findMany>> = [];
  let sideQuests: Awaited<ReturnType<typeof prisma.sideQuest.findMany>> = [];
  let dbFailed = false;

  try {
    [siteConfig, quotes, sideQuests] = await Promise.all([
      prisma.siteConfig.findUnique({ where: { slug: 'default' } }),
      prisma.siteQuote.findMany({
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      }),
      prisma.sideQuest.findMany({
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      }),
    ]);
  } catch (err) {
    dbFailed = true;
    console.error(
      '[admin/eglence] Database query failed:',
      formatSafeDbError(err)
    );
  }

  if (dbFailed) {
    return (
      <AdminShell
        activePath="/admin/eglence"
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
                Yeni tablolar (site_config, site_quotes, side_quests) henüz
                push edilmemiş olabilir.
              </p>
            </div>
          </div>
          <Button asChild variant="secondary" size="sm">
            <Link href="/admin/eglence" prefetch={false}>
              Tekrar Dene
            </Link>
          </Button>
        </HardwareModule>
      </AdminShell>
    );
  }

  const initialQuotes: AdminQuoteRow[] = quotes.map((row) => ({
    id: row.id,
    textTr: row.textTr,
    textEn: row.textEn,
    author: row.author ?? '',
    active: row.active,
    sortOrder: row.sortOrder,
  }));

  const initialSideQuests: AdminSideQuestRow[] = sideQuests.map((row) => ({
    id: row.id,
    slug: row.slug,
    titleTr: row.titleTr,
    titleEn: row.titleEn,
    summaryTr: row.summaryTr,
    summaryEn: row.summaryEn,
    kind: normalizeSideQuestKind(row.kind),
    badge: row.badge ?? '',
    techStack: row.techStack,
    linkUrl: row.linkUrl ?? '',
    published: row.published,
    sortOrder: row.sortOrder,
  }));

  const initialCommands = siteConfig
    ? sanitizeTerminalCommands(siteConfig.terminalCommands)
    : DEFAULT_SITE_CONFIG.terminalCommands;

  return (
    <AdminShell
      activePath="/admin/eglence"
      authMode={auth.mode}
      adminEmail={auth.email}
    >
      <AdminPlaygroundClient
        initialQuotes={initialQuotes}
        initialCommands={initialCommands}
        initialSideQuests={initialSideQuests}
      />
    </AdminShell>
  );
}
