import { AdminLoginForm } from '@/components/admin/AdminLoginForm';
import { AdminShell } from '@/components/admin/AdminShell';
import { getAdminAuthContext } from '@/lib/admin-auth';
import { isSupabaseServerAuthConfigured } from '@/lib/supabase-server';

export const dynamic = 'force-dynamic';

export default async function AdminLoginPage() {
  const auth = await getAdminAuthContext();
  const authConfigured = isSupabaseServerAuthConfigured();
  const isDev = process.env.NODE_ENV !== 'production';

  return (
    <AdminShell activePath="/admin/login" authMode={auth.mode}>
      <div className="flex min-h-[70vh] items-center justify-center">
        <AdminLoginForm authConfigured={authConfigured} isDev={isDev} />
      </div>
    </AdminShell>
  );
}
