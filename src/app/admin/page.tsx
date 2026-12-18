import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AdminDashboardClient } from '@/components/admin/admin-dashboard-client';
import { siteConfig } from '@/config/site';
import { getAdminSession } from '@/lib/auth';

export const metadata: Metadata = {
  title: `Admin Dashboard | ${siteConfig.brandName}`,
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect('/admin/login');
  }

  return <AdminDashboardClient adminEmail={session.email} />;
}
