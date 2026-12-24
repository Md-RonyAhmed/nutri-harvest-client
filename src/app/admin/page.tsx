import type { Metadata } from 'next';
import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { AdminDashboardClient } from '@/components/admin/admin-dashboard-client';
import { siteConfig } from '@/config/site';
import { getAdminSession } from '@/lib/auth';

export const metadata: Metadata = {
  title: `Admin Dashboard | ${siteConfig.brandName}`,
  robots: { index: false, follow: false },
};

async function AdminDashboard() {
  const session = await getAdminSession();
  if (!session) {
    redirect('/admin/login');
  }

  return <AdminDashboardClient adminEmail={session.email} />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <main id="main-content" tabIndex={-1} className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground">
          <p role="status">Checking admin session…</p>
        </main>
      }
    >
      <AdminDashboard />
    </Suspense>
  );
}
