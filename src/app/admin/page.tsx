import type { Metadata } from 'next';
import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { AdminDashboardClient } from '@/components/admin/admin-dashboard-client';
import { siteConfig } from '@/config/site';
import { getAdminSession } from '@/lib/auth';
import { Skeleton } from '@/components/ui/skeleton';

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
        <main id="main-content" tabIndex={-1} className="min-h-screen bg-background px-4 py-6 text-foreground sm:px-6">
          <div role="status" aria-label="Checking admin session" className="mx-auto max-w-[1440px] space-y-6">
            <Skeleton className="h-16 w-full rounded-xl" />
            <div className="grid gap-6 md:grid-cols-[16rem_1fr]">
              <Skeleton className="h-[34rem] rounded-xl" />
              <div className="space-y-6">
                <Skeleton className="h-48 rounded-2xl" />
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {Array.from({ length: 6 }, (_, index) => (
                    <Skeleton key={index} className="h-28 rounded-2xl" />
                  ))}
                </div>
              </div>
            </div>
            <span className="sr-only">Checking admin session…</span>
          </div>
        </main>
      }
    >
      <AdminDashboard />
    </Suspense>
  );
}
