import 'server-only';
import {
  createSupabaseServerAuthClient,
  isSupabaseServerAuthConfigured,
} from '@/lib/supabase-server';
import type { AdminAuthContext } from '@/types/chat';

export function isAdminUserClaimsAuthorized(user: {
  email?: string | null;
  email_confirmed_at?: string | null;
  app_metadata?: Record<string, unknown>;
}): boolean {
  const configuredAdminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const userEmail = user.email?.trim().toLowerCase() ?? '';
  const appRole = user.app_metadata?.role;

  // Strictly trust app_metadata (server-controlled), NEVER user_metadata.
  if (appRole === 'admin') {
    return true;
  }

  // Require verified email when authorizing via ADMIN_EMAIL allowlist.
  if (
    configuredAdminEmail &&
    userEmail &&
    userEmail === configuredAdminEmail &&
    Boolean(user.email_confirmed_at)
  ) {
    return true;
  }

  return false;
}

export async function getAdminAuthContext(): Promise<AdminAuthContext> {
  if (isSupabaseServerAuthConfigured()) {
    const supabase = await createSupabaseServerAuthClient();
    if (!supabase) {
      return {
        authorized: false,
        mode: 'supabase',
        email: null,
        reason: 'Supabase Auth client could not be initialized.',
      };
    }

    const { data, error } = await supabase.auth.getUser();
    if (error || !data?.user) {
      return {
        authorized: false,
        mode: 'supabase',
        email: null,
        reason: 'Unauthorized: active admin session required.',
      };
    }

    if (!isAdminUserClaimsAuthorized(data.user)) {
      return {
        authorized: false,
        mode: 'supabase',
        email: data.user.email ?? null,
        reason: 'Forbidden: account lacks admin authorization.',
      };
    }

    return {
      authorized: true,
      mode: 'supabase',
      email: data.user.email ?? null,
    };
  }

  // Zero-config local dev demo mode; fail-closed in production.
  if (process.env.NODE_ENV !== 'production') {
    return {
      authorized: true,
      mode: 'demo',
      email: 'demo@local',
    };
  }

  return {
    authorized: false,
    mode: 'locked',
    email: null,
    reason: 'Unauthorized: Supabase Auth is not configured in production.',
  };
}
