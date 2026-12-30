import Link from 'next/link';
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  Code2,
  Gamepad2,
  History,
  LayoutDashboard,
  LogOut,
  Mail,
  MessageSquare,
  Type,
} from 'lucide-react';
import { signOutAdminAction } from '@/actions/admin';
import { SITE_CONFIG } from '@/lib/site-config';
import { cn } from '@/lib/utils';

const NAV_GROUPS = [
  {
    label: 'Genel',
    items: [
      { href: '/admin', label: 'Özet', icon: LayoutDashboard },
      { href: '/admin/analytics', label: 'Analitik', icon: BarChart3 },
    ],
  },
  {
    label: 'İçerik',
    items: [
      { href: '/admin/projeler', label: 'Projeler', icon: Code2 },
      { href: '/admin/yazilar', label: 'Yazılar', icon: BookOpen },
      { href: '/admin/gunluk', label: 'Durum / Now & Günlük', icon: History },
    ],
  },
  {
    label: 'Kişiselleştirme',
    items: [
      { href: '/admin/metinler', label: 'Metinler / Copy', icon: Type },
      { href: '/admin/eglence', label: 'Sözler & Side Quests', icon: Gamepad2 },
    ],
  },
  {
    label: 'İletişim',
    items: [
      { href: '/admin/mesajlar', label: 'Mesajlar', icon: Mail },
      { href: '/admin/chat', label: 'Canlı Chat', icon: MessageSquare },
    ],
  },
];

export function AdminShell({
  activePath,
  authMode = 'locked',
  adminEmail,
  children,
}: {
  activePath: string;
  authMode?: 'supabase' | 'demo' | 'locked';
  adminEmail?: string | null;
  children: React.ReactNode;
}) {
  const statusBadge =
    authMode === 'supabase'
      ? {
          label: 'Supabase Auth',
          cls: 'border-[#22c55e]/50 bg-[#22c55e]/10 text-[#86efac]',
          dot: 'bg-[#22c55e]',
        }
      : authMode === 'demo'
        ? {
            label: 'Yerel Demo',
            cls: 'border-[#d97706]/50 bg-[#d97706]/10 text-[#fcd34d]',
            dot: 'bg-[#d97706]',
          }
        : {
            label: 'Fail-Closed',
            cls: 'border-[#ff4d00]/65 bg-[#ff4d00]/12 text-[#ff4d00]',
            dot: 'bg-[#ff4d00]',
          };

  return (
    <div className="min-h-screen bg-[#0a0b0c] text-[#f0ede6]">
      <div className="mx-auto grid min-h-screen max-w-[1440px] lg:grid-cols-[248px_1fr]">
        <aside className="flex flex-col justify-between border-b border-[#f0ede6]/12 bg-[#0e1013] p-5 lg:border-b-0 lg:border-r">
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 lg:block lg:space-y-3">
              <div className="flex items-center gap-2 font-mono text-xs font-medium tracking-[0.14em] text-[#f0ede6] uppercase">
                <span className={cn('h-2 w-2', statusBadge.dot)} />
                <span>{`${SITE_CONFIG.handle} // admin`}</span>
              </div>
              <div className="flex flex-col items-end gap-1.5 lg:items-start">
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-[1px] border px-2 py-0.5 font-mono text-[10px] font-medium tracking-[0.14em] uppercase',
                    statusBadge.cls
                  )}
                >
                  <span className={cn('h-1.5 w-1.5', statusBadge.dot)} />
                  <span>{statusBadge.label}</span>
                </span>
                {adminEmail ? (
                  <span className="max-w-[200px] truncate rounded-[1px] border border-[#f0ede6]/12 bg-[#0a0b0c] px-2 py-0.5 font-mono text-[10px] text-[#8a8984]">
                    {adminEmail}
                  </span>
                ) : null}
              </div>
            </div>

            <nav aria-label="Admin" className="space-y-4">
              {NAV_GROUPS.map((group) => (
                <div key={group.label} className="space-y-1.5">
                  <p className="px-3 font-mono text-[9px] font-medium tracking-[0.2em] text-[#8a8984] uppercase">
                    {group.label}
                  </p>
                  <div className="flex flex-wrap gap-1 lg:flex-col">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const active = activePath === item.href;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          aria-current={active ? 'page' : undefined}
                          className={cn(
                            'inline-flex items-center gap-2.5 rounded-[2px] border-l-2 px-3 py-2 font-mono text-[11px] tracking-[0.08em] uppercase transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#ff4d00]',
                            active
                              ? 'border-[#ff4d00] bg-[#ff4d00]/12 font-semibold text-[#f0ede6]'
                              : 'border-transparent text-[#8a8984] hover:bg-[#121316] hover:text-[#f0ede6]'
                          )}
                        >
                          <Icon
                            className={cn(
                              'h-3.5 w-3.5',
                              active ? 'text-[#ff4d00]' : 'text-[#8a8984]'
                            )}
                          />
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>
          </div>

          <div className="mt-6 space-y-3 border-t border-[#f0ede6]/12 pt-4 lg:mt-0">
            {authMode === 'supabase' ? (
              <form action={signOutAdminAction}>
                <button
                  type="submit"
                  className="inline-flex w-full items-center gap-2 rounded-[2px] border border-[#f0ede6]/16 bg-[#121316] px-3 py-2 font-mono text-[11px] tracking-[0.12em] text-[#f0ede6] uppercase transition-colors hover:border-[#ff4d00] hover:text-[#ff4d00] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#ff4d00]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Çıkış Yap</span>
                </button>
              </form>
            ) : null}

            <Link
              href="/tr"
              className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.12em] text-[#8a8984] uppercase transition-colors hover:text-[#ff4d00] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#ff4d00]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Public siteye dön</span>
            </Link>
          </div>
        </aside>

        <main className="min-w-0 p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
