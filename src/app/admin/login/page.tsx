import { AdminLoginForm } from '@/components/admin/AdminLoginForm';
import { AdminShell } from '@/components/admin/AdminShell';
import { getAdminAuthContext, getConfiguredAdminEmail } from '@/lib/admin-auth';
import { isSupabaseServerAuthConfigured } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const [auth, resolvedParams] = await Promise.all([
    getAdminAuthContext(),
    searchParams,
  ]);
  const authConfigured = Boolean(
    isSupabaseServerAuthConfigured() && getConfiguredAdminEmail()
  );
  const errorCode =
    resolvedParams.error === 'unauthorized' ||
    resolvedParams.error === 'auth_failed'
      ? resolvedParams.error
      : null;

  return (
    <AdminShell activePath="/admin/login" authMode={auth.mode}>
      <div className="flex min-h-[70vh] items-center justify-center">
        <AdminLoginForm authConfigured={authConfigured} errorCode={errorCode} />
      </div>
    </AdminShell>
  );
}
