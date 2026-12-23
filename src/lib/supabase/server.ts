import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';

export const CHAT_ATTACHMENTS_BUCKET = 'chat-attachments';

function isUsableKey(value: string | undefined): value is string {
  if (!value) return false;
  const trimmed = value.trim();
  if (trimmed.length < 20) return false;
  if (trimmed.includes('...') || trimmed.includes('***') || trimmed.includes('<')) {
    return false;
  }
  return true;
}

export function getValidSupabaseUrl(): string | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!url || url.includes('<project-ref>') || !/^https?:\/\//i.test(url)) {
    return null;
  }
  return url;
}

export function getPublicSupabaseKey(): string | null {
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (isUsableKey(anon)) return anon;
  const publishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (isUsableKey(publishable)) return publishable;
  return null;
}

function getServiceRoleKey(): string | null {
  const raw = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!isUsableKey(raw)) return null;
  // Support both legacy JWT service_role keys (eyJ...) and modern sb_secret_... keys.
  if (raw.startsWith('eyJ') || raw.startsWith('sb_secret_')) {
    return raw;
  }
  return null;
}

export function isSupabaseServerAuthConfigured(): boolean {
  return Boolean(getValidSupabaseUrl() && getPublicSupabaseKey());
}

export function isSupabaseStorageConfigured(): boolean {
  return Boolean(getValidSupabaseUrl() && getServiceRoleKey());
}

export async function createSupabaseServerAuthClient(): Promise<SupabaseClient | null> {
  const url = getValidSupabaseUrl();
  const publicKey = getPublicSupabaseKey();
  if (!url || !publicKey) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient(url, publicKey, {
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
  const url = getValidSupabaseUrl();
  const serviceRoleKey = getServiceRoleKey();
  if (!url || !serviceRoleKey) {
    return null;
  }

  if (!serviceClient) {
    serviceClient = createClient(url, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }

  return serviceClient;
}
