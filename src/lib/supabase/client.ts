import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';

let browserClient: SupabaseClient | null = null;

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

export function isSupabaseBrowserConfigured(): boolean {
  return Boolean(getValidSupabaseUrl() && getPublicSupabaseKey());
}

export function getSupabaseBrowserClient(): SupabaseClient | null {
  const url = getValidSupabaseUrl();
  const key = getPublicSupabaseKey();
  if (!url || !key) {
    return null;
  }

  if (!browserClient) {
    browserClient = createBrowserClient(url, key);
  }

  return browserClient;
}
