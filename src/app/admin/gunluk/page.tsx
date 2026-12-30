import Link from 'next/link';
import { Database, Lock } from 'lucide-react';
import {
  AdminChangelogClient,
  type AdminChangelogRow,
  type AdminCompactNowRow,
  type AdminSiteNowRow,
} from '@/components/admin/AdminChangelogClient';
import { AdminShell } from '@/components/admin/AdminShell';
import { Button } from '@/components/ui/button';
import { HardwareModule } from '@/components/ui/hardware-module';
import nowFallback from '@/data/now.json';
import { getAdminAuthContext } from '@/lib/admin-auth';
import { DEFAULT_SITE_CONFIG } from '@/lib/default-site-config';
import { formatSafeDbError, getPrismaClient } from '@/lib/db';
import type { SiteNowStatusMode } from '@/types/content';

export const dynamic = 'force-dynamic';

const VALID_STATUS_MODES = new Set<SiteNowStatusMode>([
  'auto',
  'coding',
  'available',
  'afk',
]);

function normalizeStatusMode(raw: string): SiteNowStatusMode {
  return VALID_STATUS_MODES.has(raw as SiteNowStatusMode)
    ? (raw as SiteNowStatusMode)
    : 'auto';
}

export default async function AdminChangelogPage() {
  const auth = await getAdminAuthContext();

  if (!auth.authorized) {
    return (
      <AdminShell activePath="/admin/gunluk" authMode={auth.mode}>
        <HardwareModule
          tone="chassis"
          className="mx-auto flex max-w-lg flex-col items-center justify-center px-6 py-16 text-center"
        >
          <Lock className="h-6 w-6 text-[#ff4d00]" />
          <h1 className="font-display mt-4 text-xl font-semibold text-[#f0ede6] uppercase">
            Yetkisiz Erişim (HTTP 401)
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#8a8984]">
            Günlük ve SiteNow yönetimi yalnızca doğrulanmış yönetici oturumuna
            açıktır.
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
        activePath="/admin/gunluk"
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
              Günlük ve SiteNow kayıtları yüklenemedi. Ortam bağlantısını kontrol edin.
            </p>
          </div>
        </HardwareModule>
      </AdminShell>
    );
  }

  let siteNow: Awaited<ReturnType<typeof prisma.siteNow.findUnique>> = null;
  let siteConfig: Awaited<ReturnType<typeof prisma.siteConfig.findUnique>> = null;
  let changelogs: Awaited<ReturnType<typeof prisma.changelog.findMany>> = [];
  let dbFailed = false;

  try {
    [siteNow, siteConfig, changelogs] = await Promise.all([
      prisma.siteNow.findUnique({ where: { slug: 'default' } }),
      prisma.siteConfig.findUnique({ where: { slug: 'default' } }),
      prisma.changelog.findMany({ orderBy: { releasedAt: 'desc' } }),
    ]);
  } catch (err) {
    dbFailed = true;
    console.error(
      '[admin/gunluk] Database query failed:',
      formatSafeDbError(err)
    );
  }

  if (dbFailed) {
    return (
      <AdminShell
        activePath="/admin/gunluk"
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
                Günlük ve SiteNow kayıtları şu anda yüklenemedi. Bağlantı
                ayarlarını kontrol edip tekrar deneyin.
              </p>
            </div>
          </div>
          <Button asChild variant="secondary" size="sm">
            <Link href="/admin/gunluk" prefetch={false}>
              Tekrar Dene
            </Link>
          </Button>
        </HardwareModule>
      </AdminShell>
    );
  }

  const initialSiteNow: AdminSiteNowRow = siteNow
    ? {
        activeProjectTr: siteNow.activeProjectTr,
        activeProjectEn: siteNow.activeProjectEn,
        activeProjectSlug: siteNow.activeProjectSlug,
        activeProjectDescTr: siteNow.activeProjectDescTr,
        activeProjectDescEn: siteNow.activeProjectDescEn,
        progress: siteNow.progress,
        readingTitle: siteNow.readingTitle,
        readingAuthor: siteNow.readingAuthor,
        readingUrl: siteNow.readingUrl ?? '',
        movieTitle: siteNow.movieTitle,
        movieDirectorYear: siteNow.movieDirectorYear,
        languageName: siteNow.languageName,
        languageNote: siteNow.languageNote,
        learningTech: siteNow.learningTech,
        learningNoteTr: siteNow.learningNoteTr,
        learningNoteEn: siteNow.learningNoteEn,
        statusNoteTr: siteNow.statusNoteTr,
        statusNoteEn: siteNow.statusNoteEn,
        statusMode: normalizeStatusMode(siteNow.statusMode),
      }
    : {
        activeProjectTr: nowFallback.activeProject.name,
        activeProjectEn: nowFallback.activeProject.name,
        activeProjectSlug: nowFallback.activeProject.slug,
        activeProjectDescTr: nowFallback.activeProject.description.tr,
        activeProjectDescEn: nowFallback.activeProject.description.en,
        progress: nowFallback.activeProject.progress,
        readingTitle: nowFallback.reading.title,
        readingAuthor: nowFallback.reading.author,
        readingUrl: nowFallback.reading.url ?? '',
        movieTitle: nowFallback.movie?.title ?? '',
        movieDirectorYear: nowFallback.movie?.directorYear ?? '',
        languageName: nowFallback.language?.name ?? '',
        languageNote: nowFallback.language?.note ?? '',
        learningTech: nowFallback.learning.topic,
        learningNoteTr: nowFallback.learning.note.tr,
        learningNoteEn: nowFallback.learning.note.en,
        statusNoteTr: nowFallback.statusNote.tr,
        statusNoteEn: nowFallback.statusNote.en,
        statusMode: normalizeStatusMode(nowFallback.statusMode),
      };

  const initialChangelogs: AdminChangelogRow[] = changelogs.map((row) => ({
    id: row.id,
    version: row.version,
    titleTr: row.titleTr,
    titleEn: row.titleEn,
    summaryTr: row.summaryTr,
    summaryEn: row.summaryEn,
    detailsTr: row.detailsTr,
    detailsEn: row.detailsEn,
    type: row.type,
    tags: row.tags,
    published: row.published,
    releasedAt: row.releasedAt.toISOString(),
  }));

  const initialCompactNow: AdminCompactNowRow = siteConfig
    ? {
        showNowWidget: siteConfig.showNowWidget,
        nowLocationTr: siteConfig.nowLocationTr,
        nowLocationEn: siteConfig.nowLocationEn,
        nowFocusTr: siteConfig.nowFocusTr,
        nowFocusEn: siteConfig.nowFocusEn,
        nowEnergyTr: siteConfig.nowEnergyTr,
        nowEnergyEn: siteConfig.nowEnergyEn,
        nowGameTr: siteConfig.nowGameTr,
        nowGameEn: siteConfig.nowGameEn,
      }
    : {
        showNowWidget: DEFAULT_SITE_CONFIG.showNowWidget,
        nowLocationTr: DEFAULT_SITE_CONFIG.compactNow.locationTr,
        nowLocationEn: DEFAULT_SITE_CONFIG.compactNow.locationEn,
        nowFocusTr: DEFAULT_SITE_CONFIG.compactNow.focusTr,
        nowFocusEn: DEFAULT_SITE_CONFIG.compactNow.focusEn,
        nowEnergyTr: DEFAULT_SITE_CONFIG.compactNow.energyTr,
        nowEnergyEn: DEFAULT_SITE_CONFIG.compactNow.energyEn,
        nowGameTr: DEFAULT_SITE_CONFIG.compactNow.gameTr,
        nowGameEn: DEFAULT_SITE_CONFIG.compactNow.gameEn,
      };

  return (
    <AdminShell
      activePath="/admin/gunluk"
      authMode={auth.mode}
      adminEmail={auth.email}
    >
      <AdminChangelogClient
        initialCompactNow={initialCompactNow}
        initialSiteNow={initialSiteNow}
        initialChangelogs={initialChangelogs}
      />
    </AdminShell>
  );
}
