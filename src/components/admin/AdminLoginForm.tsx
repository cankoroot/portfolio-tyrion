'use client';

import * as React from 'react';
import { AlertCircle, Loader2, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HardwareModule } from '@/components/ui/hardware-module';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

export function AdminLoginForm({
  authConfigured,
  errorCode,
}: {
  authConfigured: boolean;
  errorCode?: string | null;
}) {
  const [pending, setPending] = React.useState(false);
  const [localError, setLocalError] = React.useState<string | null>(null);

  const errorMessage =
    localError ??
    (errorCode === 'unauthorized'
      ? 'Bu GitHub hesabı yönetim paneli için yetkili değil veya e-posta doğrulanmamış.'
      : errorCode === 'auth_failed'
        ? 'OAuth doğrulaması tamamlanamadı. Lütfen yeniden deneyin.'
        : null);

  const handleGitHubSignIn = async () => {
    setLocalError(null);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setLocalError('Supabase Auth yapılandırılmadığı için giriş başlatılamadı.');
      return;
    }

    setPending(true);
    try {
      const redirectTo = `${window.location.origin}/auth/callback?next=/admin`;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'github',
        options: {
          redirectTo,
        },
      });
      if (error) {
        setLocalError('GitHub OAuth oturumu başlatılamadı.');
        setPending(false);
      }
    } catch {
      setLocalError('Kimlik doğrulama servisine ulaşılamadı.');
      setPending(false);
    }
  };

  return (
    <HardwareModule tone="chassis" className="w-full max-w-md p-6 sm:p-8">
      <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-[#ff4d00] uppercase">
        <Lock className="h-3.5 w-3.5" />
        <span>
          {authConfigured
            ? 'Supabase SSR // GitHub OAuth'
            : 'Auth Disconnected (Fail-Closed)'}
        </span>
      </div>

      <h1 className="font-display mt-3 text-2xl font-semibold tracking-[-0.025em] text-[#f0ede6] uppercase">
        Yönetim Girişi
      </h1>
      <p className="mt-2 text-xs leading-relaxed text-[#8a8984]">
        Yalnızca doğrulanmış <code className="font-mono text-[#f0ede6]">ADMIN_EMAIL</code> allowlist
        hesabı GitHub OAuth üzerinden erişebilir.
      </p>

      {errorMessage ? (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-[2px] border border-[#ff4d00]/65 bg-[#ff4d00]/10 p-3.5 font-mono text-[11px] leading-relaxed text-[#f0ede6]"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#ff4d00]" />
          <span>{errorMessage}</span>
        </div>
      ) : null}

      <div className="mt-6">
        <Button
          type="button"
          variant={authConfigured ? 'primary' : 'secondary'}
          disabled={!authConfigured || pending}
          onClick={() => void handleGitHubSignIn()}
          className="w-full"
        >
          {pending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>GitHub’a yönlendiriliyor...</span>
            </>
          ) : (
            <>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-4 w-4 fill-current"
              >
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z" />
              </svg>
              <span>
                {authConfigured
                  ? 'GitHub ile Giriş Yap'
                  : 'Kilitli (Auth Yapılandırılmadı)'}
              </span>
            </>
          )}
        </Button>
      </div>
    </HardwareModule>
  );
}
