import 'server-only';
import {
  createSupabaseServerAuthClient,
  isSupabaseServerAuthConfigured,
} from '@/lib/supabase/server';
import type { AdminAuthContext } from '@/types/chat';

export interface SupabaseUserClaims {
  email?: string | null;
  email_confirmed_at?: string | null;
  app_metadata?: Record<string, unknown>;
}

export function getConfiguredAdminEmail(): string | null {
  const raw = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!raw || !raw.includes('@')) {
    return null;
  }
  return raw;
}

export function isAdminEmailAuthorized(user: SupabaseUserClaims): boolean {
  const configuredAdminEmail = getConfiguredAdminEmail();
  if (!configuredAdminEmail) {
    return false;
  }
  const userEmail = user.email?.trim().toLowerCase() ?? '';
  return (
    Boolean(userEmail) &&
    userEmail === configuredAdminEmail &&
    Boolean(user.email_confirmed_at)
  );
}

export function isAdminUserClaimsAuthorized(user: SupabaseUserClaims): boolean {
  // Fail-closed: ADMIN_EMAIL must be configured cleanly.
  if (!getConfiguredAdminEmail()) {
    return false;
  }

  // Strictly trust app_metadata (server-controlled), NEVER user_metadata.
  if (user.app_metadata?.role === 'admin') {
    return true;
  }

  return isAdminEmailAuthorized(user);
}

export async function getAdminAuthContext(): Promise<AdminAuthContext> {
  if (!isSupabaseServerAuthConfigured() || !getConfiguredAdminEmail()) {
    return {
      authorized: false,
      mode: 'locked',
      email: null,
      reason: 'Unauthorized: Supabase Auth or ADMIN_EMAIL is not configured.',
    };
  }

  try {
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
  } catch {
    return {
      authorized: false,
      mode: 'supabase',
      email: null,
      reason: 'Auth verification failed.',
    };
  }
}

export async function requireAdmin(): Promise<AdminAuthContext> {
  const context = await getAdminAuthContext();
  if (!context.authorized) {
    throw new Error('UNAUTHORIZED');
  }
  return context;
}
