'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { isAdminUserClaimsAuthorized } from '@/lib/admin-auth';
import { checkChatRateLimit } from '@/lib/chat/rate-limit';
import {
  createSupabaseServerAuthClient,
  isSupabaseServerAuthConfigured,
} from '@/lib/supabase-server';
import { adminLoginSchema } from '@/lib/validations';
import type { AdminAuthActionState } from '@/types/chat';

const GENERIC_AUTH_ERROR = 'Kimlik doğrulama başarısız.';

export async function signInAdminAction(
  _prevState: AdminAuthActionState,
  formData: FormData
): Promise<AdminAuthActionState> {
  void _prevState;

  if (!isSupabaseServerAuthConfigured()) {
    if (process.env.NODE_ENV !== 'production') {
      redirect('/admin/chat');
    }
    return {
      status: 'error',
      message: 'Unauthorized: Supabase Auth is not configured in production.',
    };
  }

  if (!(formData instanceof FormData)) {
    return {
      status: 'error',
      message: GENERIC_AUTH_ERROR,
    };
  }

  const hdrs = await headers();
  if (!checkChatRateLimit(hdrs, 'admin_login')) {
    return {
      status: 'error',
      message: 'Çok fazla deneme yapıldı. Lütfen daha sonra tekrar deneyin.',
    };
  }

  const rawEmailEntry = formData.get('email');
  const rawPasswordEntry = formData.get('password');
  const rawEmail = typeof rawEmailEntry === 'string' ? rawEmailEntry : '';
  const rawPassword = typeof rawPasswordEntry === 'string' ? rawPasswordEntry : '';
  const parsed = adminLoginSchema.safeParse({
    email: rawEmail,
    password: rawPassword,
  });

  if (!parsed.success) {
    return {
      status: 'error',
      message: GENERIC_AUTH_ERROR,
    };
  }

  const supabase = await createSupabaseServerAuthClient();
  if (!supabase) {
    return {
      status: 'error',
      message: 'Auth servisine şu an ulaşılamıyor.',
    };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data?.user) {
    return {
      status: 'error',
      message: GENERIC_AUTH_ERROR,
    };
  }

  // Return identical generic error message to prevent account/email enumeration.
  if (!isAdminUserClaimsAuthorized(data.user)) {
    await supabase.auth.signOut();
    return {
      status: 'error',
      message: GENERIC_AUTH_ERROR,
    };
  }

  redirect('/admin/chat');
}

export async function signOutAdminAction(): Promise<void> {
  if (isSupabaseServerAuthConfigured()) {
    const supabase = await createSupabaseServerAuthClient();
    await supabase?.auth.signOut();
  }
  redirect('/admin/login');
}
