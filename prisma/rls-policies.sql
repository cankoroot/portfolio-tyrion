-- =============================================================================
-- Supabase / PostgreSQL Row Level Security (RLS) Policies
-- Portfolio: cankoroot (Burak Yaldız)
--
-- Apply this file AFTER `prisma db push` or migrations on Supabase.
-- =============================================================================

-- 1. Enable RLS on all application tables
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.changelogs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- 2. Public catalog read policies (published rows only)
DROP POLICY IF EXISTS "Public can read published posts" ON public.posts;
CREATE POLICY "Public can read published posts"
  ON public.posts
  FOR SELECT
  TO anon, authenticated
  USING (published = true);

DROP POLICY IF EXISTS "Public can read published projects" ON public.projects;
CREATE POLICY "Public can read published projects"
  ON public.projects
  FOR SELECT
  TO anon, authenticated
  USING (published = true);

DROP POLICY IF EXISTS "Public can read published changelogs" ON public.changelogs;
CREATE POLICY "Public can read published changelogs"
  ON public.changelogs
  FOR SELECT
  TO anon, authenticated
  USING (published = true);

-- 3. Lock down contact_messages: DENY ALL for PUBLIC, anon & authenticated roles.
-- Intentionally NO SELECT / INSERT / UPDATE / DELETE policies are created.
-- Writes occur strictly through trusted server-side Server Actions via Prisma
-- (service role / direct database connection), never directly from browser clients.
-- Do NOT enable FORCE ROW LEVEL SECURITY unless a dedicated non-owner writer role
-- with an explicit INSERT policy is configured.
REVOKE ALL ON TABLE public.contact_messages FROM PUBLIC, anon, authenticated;

-- Hardening: ensure PUBLIC, anonymous, and authenticated roles cannot mutate public content
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.posts FROM PUBLIC, anon, authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.projects FROM PUBLIC, anon, authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.changelogs FROM PUBLIC, anon, authenticated;

-- 4. Lock down live chat tables: strict DENY ALL for PUBLIC, anon & authenticated.
-- All reads/writes occur exclusively via trusted Next.js server routes using Prisma
-- after verifying either the HttpOnly guest token cookie (timingSafeEqual) or
-- Supabase Auth admin claims (getUser + ADMIN_EMAIL / app_metadata.role).
ALTER TABLE public.chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.chat_sessions FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.chat_messages FROM PUBLIC, anon, authenticated;

-- 5. Private Supabase Storage bucket setup for chat attachments (run idempotently):
-- INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
-- VALUES (
--   'chat-attachments',
--   'chat-attachments',
--   false,
--   10485760,
--   ARRAY[
--     'image/png',
--     'image/jpeg',
--     'image/webp',
--     'image/gif',
--     'application/pdf',
--     'text/plain',
--     'text/markdown',
--     'application/zip'
--   ]
-- )
-- ON CONFLICT (id) DO UPDATE SET
--   public = false,
--   file_size_limit = EXCLUDED.file_size_limit,
--   allowed_mime_types = EXCLUDED.allowed_mime_types;
--
-- Note: Do NOT create public/anon/authenticated SELECT or INSERT policies on storage.objects
-- for `chat-attachments`. All uploads and downloads are proxied through server routes
-- using SUPABASE_SERVICE_ROLE_KEY after auth & magic-byte checks.

-- 6. KVKK 1-year retention purge queries (schedule via pg_cron or trusted server job):
-- DELETE FROM public.contact_messages WHERE expires_at <= NOW();
--
-- IMPORTANT (Live Chat — avoid orphaned PII files in private Storage!):
-- Do NOT run bare SQL `DELETE FROM public.chat_sessions WHERE expires_at <= NOW();`
-- on sessions that have `chat_messages.attachment_path IS NOT NULL`. Run a trusted
-- server/Edge Function purge job that FIRST removes matching objects from the private
-- `chat-attachments` bucket via Supabase Storage API, and ONLY THEN executes:
-- DELETE FROM public.chat_sessions WHERE expires_at <= NOW();
-- (Deleting a chat_session cascades to chat_messages via ON DELETE CASCADE.)

-- 7. Lock down privacy-first analytics tables: strict DENY ALL for PUBLIC, anon & authenticated.
-- Writes occur strictly via trusted Next.js server routes using Prisma after bot-filtering,
-- same-origin validation, rate limiting, and daily-rotating HMAC-SHA256 hashing (no raw IP/UA).
ALTER TABLE public.analytics_daily_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_daily_geo ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_daily_referrers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_daily_visitors ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.analytics_daily_stats FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.analytics_daily_geo FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.analytics_daily_referrers FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.analytics_daily_visitors FROM PUBLIC, anon, authenticated;

-- 8. Rolling 48-hour purge for daily uniqueness hashes (schedule via pg_cron or server job):
-- Keeps only today and yesterday UTC so hashes never exceed 48 hours of retention.
-- DELETE FROM public.analytics_daily_visitors WHERE date_utc < to_char((NOW() AT TIME ZONE 'UTC') - INTERVAL '1 day', 'YYYY-MM-DD');

-- 9. Public read-only status widget table (SiteNow)
ALTER TABLE public.site_now ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can read site_now" ON public.site_now;
CREATE POLICY "Public can read site_now"
  ON public.site_now
  FOR SELECT
  TO anon, authenticated
  USING (true);
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.site_now FROM PUBLIC, anon, authenticated;

-- Note: When Supabase Auth admin dashboard is enabled in a later phase,
-- explicit admin policies MUST use `TO authenticated` with verified app_metadata
-- claims via `(SELECT auth.jwt())` (never deprecated `auth.role()` and never
-- user-editable `user_metadata`), behind server-side session verification.
