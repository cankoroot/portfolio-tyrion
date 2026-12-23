import Link from 'next/link';
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Code2,
  Database,
  History,
  Lock,
  Mail,
  MessageSquare,
} from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { HardwareModule } from '@/components/ui/hardware-module';
import { getAdminAuthContext } from '@/lib/admin-auth';
import { formatSafeDbError, getPrismaClient } from '@/lib/db';

export const dynamic = 'force-dynamic';

const QUICK_LINKS = [
  {
    href: '/admin/analytics',
    label: 'Analitik',
    desc: 'Çerezsiz, KVKK uyumlu günlük trafik ve okuma derinliği',
    icon: BarChart3,
  },
  {
    href: '/admin/projeler',
    label: 'Projeler',
    desc: 'Proje kayıtları, yayın durumu ve mimari notlar',
    icon: Code2,
  },
  {
    href: '/admin/yazilar',
    label: 'Yazılar',
    desc: 'Tiptap editör, kod blokları ve FSEK kaynak atıfları',
    icon: BookOpen,
  },
  {
    href: '/admin/gunluk',
    label: 'Now & Günlük',
    desc: 'Kitap, film, dil kartları ve sürüm günlüğü kayıtları',
    icon: History,
  },
  {
    href: '/admin/mesajlar',
    label: 'Mesajlar',
    desc: 'KVKK saklama süresi ve kalıcı imha kontrolleri',
    icon: Mail,
  },
  {
    href: '/admin/chat',
    label: 'Canlı Chat',
    desc: 'Gerçek zamanlı ziyaretçi oturumları ve ek dosyalar',
    icon: MessageSquare,
  },
];

export default async function AdminOverviewPage() {
  const auth = await getAdminAuthContext();

  if (!auth.authorized) {
    return (
      <AdminShell activePath="/admin" authMode={auth.mode}>
        <HardwareModule
          tone="chassis"
          className="mx-auto flex max-w-lg flex-col items-center justify-center px-6 py-16 text-center"
        >
          <Lock className="h-6 w-6 text-[#ff4d00]" />
          <h1 className="font-display mt-4 text-xl font-semibold text-[#f0ede6] uppercase">
            Yetkisiz Erişim (HTTP 401)
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#8a8984]">
            Yönetim paneli fail-closed durumdadır. Gerçek veritabanı veya PII
            sorgusu yalnızca doğrulanmış yönetici oturumunda çalıştırılır.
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
        activePath="/admin"
        authMode={auth.mode}
        adminEmail={auth.email}
      >
        <HardwareModule
          tone="chassis"
          className="border-[#ff4d00]/50 p-6 text-sm text-[#f0ede6]"
        >
          <div className="flex items-start gap-3">
            <Database className="mt-0.5 h-5 w-5 shrink-0 text-[#ff4d00]" />
            <div>
              <p className="font-medium">Veritabanı bağlantısı kullanılamıyor</p>
              <p className="mt-1 text-xs text-[#8a8984]">
                POSTGRES_PRISMA_URL / DATABASE_URL ortam değişkeni yapılandırılmalı.
              </p>
            </div>
          </div>
        </HardwareModule>
      </AdminShell>
    );
  }

  let totalProjects = 0;
  let publishedPosts = 0;
  let draftProjects = 0;
  let draftPosts = 0;
  let draftChangelogs = 0;
  let unreadMessages = 0;
  let openChats = 0;
  let siteNow: Awaited<ReturnType<typeof prisma.siteNow.findUnique>> = null;
  let dbFailed = false;

  try {
    [
      totalProjects,
      publishedPosts,
      draftProjects,
      draftPosts,
      draftChangelogs,
      unreadMessages,
      openChats,
      siteNow,
    ] = await Promise.all([
      prisma.project.count(),
      prisma.post.count({ where: { published: true } }),
      prisma.project.count({ where: { published: false } }),
      prisma.post.count({ where: { published: false } }),
      prisma.changelog.count({ where: { published: false } }),
      prisma.contactMessage.count({ where: { status: 'NEW' } }),
      prisma.chatSession.count({ where: { status: 'OPEN' } }),
      prisma.siteNow.findUnique({ where: { slug: 'default' } }),
    ]);
  } catch (err) {
    dbFailed = true;
    console.error('[admin] Database query failed:', formatSafeDbError(err));
  }

  if (dbFailed) {
    return (
      <AdminShell
        activePath="/admin"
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
                Yönetim özeti şu anda yüklenemedi. Bağlantı ayarlarını kontrol edip
                tekrar deneyin.
              </p>
            </div>
          </div>
          <Button asChild variant="secondary" size="sm">
            <Link href="/admin" prefetch={false}>
              Tekrar Dene
            </Link>
          </Button>
        </HardwareModule>
      </AdminShell>
    );
  }

  const totalDrafts = draftProjects + draftPosts + draftChangelogs;

  const stats = [
    {
      label: 'Toplam Proje',
      value: String(totalProjects),
      sub: `${draftProjects} taslak`,
      href: '/admin/projeler',
    },
    {
      label: 'Yayındaki Yazı',
      value: String(publishedPosts),
      sub: `${totalDrafts} toplam taslak`,
      href: '/admin/yazilar',
    },
    {
      label: 'Okunmamış Mesaj',
      value: String(unreadMessages),
      sub: 'status: NEW',
      href: '/admin/mesajlar',
    },
    {
      label: 'Açık Sohbet',
      value: String(openChats),
      sub: 'status: OPEN',
      href: '/admin/chat',
    },
  ];

  return (
    <AdminShell
      activePath="/admin"
      authMode={auth.mode}
      adminEmail={auth.email}
    >
      <div className="space-y-8">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#f0ede6]/12 pb-6">
          <div>
            <p className="font-mono text-xs tracking-[0.16em] text-[#ff4d00] uppercase">
              {'ADMIN // CONSOLE OVERVIEW'}
            </p>
            <h1 className="font-display mt-2 text-3xl font-semibold tracking-[-0.03em] text-[#f0ede6] uppercase">
              Yönetim Konsolu
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#8a8984]">
              Canlı PostgreSQL (Supabase) bağlantısı aktif. İçerik güncellemeleri
              ilgili TR/EN public sayfaları ve RSS/Sitemap çıktılarını anında yeniler.
            </p>
          </div>
          <Badge variant="default" className="font-mono text-[10px] uppercase">
            DB // CONNECTED
          </Badge>
        </header>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <Link key={stat.label} href={stat.href} className="group block">
              <HardwareModule
                tone="chassis"
                className="h-full p-5 transition-colors group-hover:border-[#ff4d00]/55"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono text-[10px] tracking-[0.16em] text-[#8a8984] uppercase">
                    {stat.label}
                  </p>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#8a8984] transition-colors group-hover:text-[#ff4d00]" />
                </div>
                <p className="mt-2 font-mono text-3xl font-semibold text-[#f0ede6]">
                  {stat.value}
                </p>
                <p className="mt-1 font-mono text-[10px] text-[#8a8984]">
                  {stat.sub}
                </p>
              </HardwareModule>
            </Link>
          ))}
        </section>

        <section className="grid gap-4 lg:grid-cols-12">
          <HardwareModule
            tone="chassis"
            className="flex flex-col justify-between gap-4 p-5 lg:col-span-5"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-[#ff4d00] uppercase">
                  <Activity className="h-3.5 w-3.5" />
                  <span>{'SITE NOW // CANLI DURUM'}</span>
                </p>
                <Link
                  href="/admin/gunluk"
                  className="font-mono text-[10px] text-[#8a8984] uppercase underline-offset-4 hover:text-[#f0ede6] hover:underline"
                >
                  Düzenle
                </Link>
              </div>

              {siteNow ? (
                <div className="space-y-3">
                  <div>
                    <p className="font-display text-lg font-semibold text-[#f0ede6]">
                      {siteNow.activeProjectTr}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#8a8984]">
                      {siteNow.activeProjectDescTr}
                    </p>
                  </div>
                  <div>
                    <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] text-[#8a8984]">
                      <span>{`İlerleme (${siteNow.activeProjectSlug})`}</span>
                      <span className="text-[#f0ede6]">{`${siteNow.progress}%`}</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-[1px] bg-[#0a0b0c]">
                      <div
                        className="h-full bg-[#ff4d00]"
                        style={{
                          width: `${Math.max(0, Math.min(100, siteNow.progress))}%`,
                        }}
                      />
                    </div>
                  </div>
                  <div className="grid gap-2 border-t border-[#f0ede6]/10 pt-3 font-mono text-[10px] sm:grid-cols-3">
                    <div className="rounded-[1px] border border-[#f0ede6]/10 bg-[#0a0b0c] p-2">
                      <p className="text-[#ff4d00] uppercase">Kitap</p>
                      <p className="mt-1 truncate text-[#f0ede6]">
                        {siteNow.readingTitle || '—'}
                      </p>
                    </div>
                    <div className="rounded-[1px] border border-[#f0ede6]/10 bg-[#0a0b0c] p-2">
                      <p className="text-[#ff4d00] uppercase">Film</p>
                      <p className="mt-1 truncate text-[#f0ede6]">
                        {siteNow.movieTitle || '—'}
                      </p>
                    </div>
                    <div className="rounded-[1px] border border-[#f0ede6]/10 bg-[#0a0b0c] p-2">
                      <p className="text-[#ff4d00] uppercase">Dil</p>
                      <p className="mt-1 truncate text-[#f0ede6]">
                        {siteNow.languageName || '—'}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] text-[#8a8984]">
                    <span className="rounded-[1px] border border-[#f0ede6]/14 px-2 py-0.5 text-[#f0ede6] uppercase">
                      {`mode: ${siteNow.statusMode}`}
                    </span>
                    <span className="truncate">{siteNow.learningTech}</span>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#8a8984]">
                  Henüz canlı SiteNow kaydı bulunmuyor. Günlük ekranından kaydederek
                  oluşturabilirsiniz.
                </p>
              )}
            </div>
          </HardwareModule>

          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
            {QUICK_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href} className="group block">
                  <HardwareModule
                    tone="chassis"
                    className="flex h-full flex-col justify-between p-4 transition-colors group-hover:border-[#ff4d00]/55"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <Icon className="h-4 w-4 shrink-0 text-[#ff4d00]" />
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#8a8984] transition-colors group-hover:text-[#f0ede6]" />
                    </div>
                    <div className="mt-4">
                      <p className="font-display text-base font-medium text-[#f0ede6]">
                        {item.label}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#8a8984]">
                        {item.desc}
                      </p>
                    </div>
                  </HardwareModule>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
