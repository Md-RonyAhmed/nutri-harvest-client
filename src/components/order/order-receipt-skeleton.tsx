import { Skeleton } from '@/components/ui/skeleton';

export function OrderReceiptSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading order receipt"
      aria-busy="true"
      className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12"
    >
      <div className="space-y-6 rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8">
        <div className="flex flex-col items-center gap-3 border-b border-border pb-6">
          <Skeleton className="h-14 w-14 rounded-full" />
          <Skeleton className="h-7 w-72 max-w-full rounded-full" />
          <Skeleton className="h-8 w-64 max-w-full" />
          <Skeleton className="h-5 w-full max-w-xl" />
          <Skeleton className="h-9 w-56 rounded-xl" />
        </div>
        <div className="grid gap-4 rounded-xl border border-border bg-background p-4 sm:grid-cols-2">
          <div className="space-y-3">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-4 w-full" />
          </div>
          <div className="space-y-3">
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        </div>
        <Skeleton className="h-52 w-full rounded-xl" />
      </div>
      <span className="sr-only">Loading your order receipt…</span>
    </div>
  );
}
