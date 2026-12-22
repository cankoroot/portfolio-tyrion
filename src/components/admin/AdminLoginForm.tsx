'use client';

import * as React from 'react';
import Link from 'next/link';
import { AlertCircle, ArrowRight, Loader2, Lock } from 'lucide-react';
import { signInAdminAction } from '@/actions/chat';
import { Button } from '@/components/ui/button';
import { HardwareModule } from '@/components/ui/hardware-module';
import { Input } from '@/components/ui/input';
import type { AdminAuthActionState } from '@/types/chat';

const INITIAL_STATE: AdminAuthActionState = { status: 'idle' };

export function AdminLoginForm({
  authConfigured,
  isDev,
}: {
  authConfigured: boolean;
  isDev: boolean;
}) {
  const [state, formAction, isPending] = React.useActionState(
    signInAdminAction,
    INITIAL_STATE
  );

  return (
    <HardwareModule tone="chassis" className="w-full max-w-md p-6 sm:p-8">
      <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-[#ff4d00] uppercase">
        <Lock className="h-3.5 w-3.5" />
        <span>
          {authConfigured
            ? 'Supabase Auth Aktif'
            : isDev
              ? 'Yerel Demo Modu'
              : 'Auth Disconnected (HTTP 401)'}
        </span>
      </div>

      <h1 className="font-display mt-3 text-2xl font-semibold tracking-[-0.025em] text-[#f0ede6] uppercase">
        Yönetim Girişi
      </h1>

      {!authConfigured && isDev ? (
        <div className="mt-4 space-y-3 border-l-2 border-[#d97706] bg-[#181a1f] p-4 text-xs leading-relaxed text-[#f0ede6]/90">
          <p className="font-mono text-[10px] tracking-[0.14em] text-[#fcd34d] uppercase">
            Yerel Demo Modu Aktif
          </p>
          <p className="text-[#8a8984]">
            Supabase env değişkenleri henüz tanımlanmadı. Geliştirme ortamında
            doğrudan canlı sohbet konsolunu açabilirsiniz.
          </p>
          <Button asChild variant="primary" size="sm">
            <Link href="/admin/chat">
              <span>/admin/chat Aç</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      ) : null}

      {!authConfigured && !isDev ? (
        <p className="mt-3 text-sm leading-relaxed text-[#8a8984]">
          Supabase Auth üretim ortamında yapılandırılmadığı için yönetim paneli
          fail-closed olarak kilitlidir.
        </p>
      ) : null}

      <form action={formAction} className="mt-6 space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="admin-email"
            className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#f0ede6]/85"
          >
            E-posta
          </label>
          <Input
            id="admin-email"
            name="email"
            type="email"
            autoComplete="username"
            placeholder="admin@cankoroot.dev"
            required={authConfigured}
            disabled={!authConfigured && !isDev}
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="admin-password"
            className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#f0ede6]/85"
          >
            Parola
          </label>
          <Input
            id="admin-password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••••••"
            required={authConfigured}
            disabled={!authConfigured && !isDev}
          />
        </div>

        {state.status === 'error' && state.message ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-[2px] border border-[#ff4d00]/60 bg-[#ff4d00]/10 p-3 font-mono text-[11px] text-[#f0ede6]"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ff4d00]" />
            <span>{state.message}</span>
          </div>
        ) : null}

        <Button
          type="submit"
          variant={authConfigured ? 'primary' : 'secondary'}
          disabled={isPending || (!authConfigured && !isDev)}
          className="w-full"
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Doğrulanıyor...</span>
            </>
          ) : authConfigured ? (
            <span>Giriş Yap</span>
          ) : (
            <span>Kilitli (Auth Yapılandırılmadı)</span>
          )}
        </Button>
      </form>
    </HardwareModule>
  );
}
