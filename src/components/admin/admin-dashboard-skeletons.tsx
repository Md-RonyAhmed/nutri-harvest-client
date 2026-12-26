import type { ReactNode } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

function LoadingRegion({ children }: { children: ReactNode }) {
  return (
    <div role="status" aria-label="Loading dashboard data" className="space-y-6">
      {children}
      <span className="sr-only">Loading…</span>
    </div>
  );
}

export function AdminOverviewSkeleton() {
  return (
    <LoadingRegion>
      <section className="rounded-2xl border border-border bg-card p-5">
        <Skeleton className="mb-2 h-5 w-52" />
        <Skeleton className="mb-5 h-3 w-full max-w-3xl" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="rounded-xl border border-border bg-background p-4">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="mt-3 h-7 w-16" />
            </div>
          ))}
        </div>
        <div className="mt-5 border-t border-border pt-5">
          <Skeleton className="mb-3 h-4 w-48" />
          <Skeleton className="h-16 w-full rounded-xl" />
        </div>
      </section>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="rounded-2xl border border-border bg-card p-4">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="mt-2 h-7 w-24" />
            <Skeleton className="mt-2 h-3 w-20" />
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-12">
        <Skeleton className="h-80 rounded-2xl lg:col-span-7" />
        <Skeleton className="h-80 rounded-2xl lg:col-span-5" />
      </div>
      <Skeleton className="h-72 rounded-2xl" />
    </LoadingRegion>
  );
}

export function AdminOrdersSkeleton() {
  return (
    <LoadingRegion>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap flex-1 gap-2">
          <Skeleton className="h-10 min-w-52 max-w-sm flex-1" />
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-10 w-36" />
          <Skeleton className="h-10 w-36" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-10 w-24" />
        </div>
      </div>
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="grid grid-cols-8 gap-4 border-b border-border bg-secondary/50 px-4 py-3">
          {Array.from({ length: 8 }, (_, index) => (
            <Skeleton key={index} className="h-3 w-full max-w-16" />
          ))}
        </div>
        {Array.from({ length: 6 }, (_, row) => (
          <div key={row} className="grid grid-cols-8 items-center gap-4 border-b border-border px-4 py-4 last:border-0">
            {Array.from({ length: 8 }, (_, column) => (
              <Skeleton key={column} className={`h-4 ${column === 1 ? 'w-24' : 'w-full max-w-16'}`} />
            ))}
          </div>
        ))}
      </div>
    </LoadingRegion>
  );
}

export function AdminAnalyticsSkeleton() {
  return (
    <LoadingRegion>
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-6 w-72 max-w-full" />
          <Skeleton className="h-3 w-96 max-w-full" />
        </div>
        <Skeleton className="h-10 w-36" />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-64 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
      <Skeleton className="h-72 rounded-2xl" />
    </LoadingRegion>
  );
}

export function AdminProductsSkeleton() {
  return (
    <LoadingRegion>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-7 w-14 rounded-full" />
          <Skeleton className="h-7 w-20 rounded-full" />
          <Skeleton className="h-7 w-28 rounded-full" />
        </div>
        <Skeleton className="h-10 w-40" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="space-y-3 rounded-2xl border border-border bg-card p-4">
            <div className="flex items-start gap-3">
              <Skeleton className="h-16 w-16 shrink-0 rounded-xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-4 w-20" />
              </div>
            </div>
            <Skeleton className="h-10 w-full" />
          </div>
        ))}
      </div>
    </LoadingRegion>
  );
}

export function AdminCategoriesSkeleton() {
  return (
    <LoadingRegion>
      <div className="max-w-2xl space-y-6">
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-end">
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 w-20" />
        </div>
        <div className="space-y-2">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3">
              <div className="space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-24" />
              </div>
              <Skeleton className="h-9 w-9" />
            </div>
          ))}
        </div>
      </div>
    </LoadingRegion>
  );
}

export function AdminAuditSkeleton() {
  return (
    <LoadingRegion>
      <div className="rounded-2xl border border-border bg-card p-5">
        <Skeleton className="mb-4 h-5 w-56" />
        <div className="divide-y divide-border">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
              <Skeleton className="h-4 w-64 max-w-full" />
              <Skeleton className="h-3 w-36" />
            </div>
          ))}
        </div>
      </div>
    </LoadingRegion>
  );
}
