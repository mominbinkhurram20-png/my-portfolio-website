import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { requireAdminUser } from '@/lib/supabase/server';
import { AdminSetupBanner } from '@/components/admin/AdminSetupBanner';
import { AdminSidebar } from '@/components/admin/AdminSidebar';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { supabase, user, isAdmin, configured } = await requireAdminUser();

  if (!configured) {
    return <AdminSetupBanner />;
  }

  if (!user || !isAdmin || !supabase) {
    redirect('/admin/login');
  }

  const { count: unreadCount } = await supabase
    .from('contact_messages')
    .select('id', { count: 'exact', head: true })
    .eq('is_read', false)
    .eq('is_archived', false);

  return (
    <div className="flex min-h-screen flex-col bg-[#090B10] text-[#F5F4EF] lg:flex-row">
      <AdminSidebar adminEmail={user.email ?? 'Admin'} unreadCount={unreadCount ?? 0} />
      <main className="flex-1 overflow-x-hidden p-5 sm:p-8 lg:p-10">{children}</main>
    </div>
  );
}
