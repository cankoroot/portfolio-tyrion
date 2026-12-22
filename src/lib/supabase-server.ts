import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';

export const CHAT_ATTACHMENTS_BUCKET = 'chat-attachments';

function getValidSupabaseUrl(): string | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!url || url.includes('<project-ref>') || !/^https?:\/\//i.test(url)) {
    return null;
  }
  return url;
}

export function isSupabaseServerAuthConfigured(): boolean {
  const url = getValidSupabaseUrl();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  return Boolean(url && anonKey);
}

export function isSupabaseStorageConfigured(): boolean {
  const url = getValidSupabaseUrl();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return Boolean(url && serviceRoleKey);
}

export async function createSupabaseServerAuthClient(): Promise<SupabaseClient | null> {
  if (!isSupabaseServerAuthConfigured()) {
    return null;
  }

  const url = getValidSupabaseUrl()!;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!.trim();
  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Called from a Server Component where cookie mutation is disallowed.
        }
      },
    },
  });
}

let serviceClient: SupabaseClient | null = null;

export function getSupabaseServiceClient(): SupabaseClient | null {
  if (!isSupabaseStorageConfigured()) {
    return null;
  }

  if (!serviceClient) {
    const url = getValidSupabaseUrl()!;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!.trim();
    serviceClient = createClient(url, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }

  return serviceClient;
}
