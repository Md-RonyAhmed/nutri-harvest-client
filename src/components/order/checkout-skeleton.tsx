import { Skeleton } from '@/components/ui/skeleton';

export function CheckoutSkeleton() {
  return (
    <div
      aria-label="Loading checkout"
      aria-busy="true"
      className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 sm:py-12 lg:px-8"
    >
      <div className="mb-8 space-y-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-9 w-64 max-w-full" />
        <Skeleton className="h-5 w-full max-w-2xl" />
      </div>
      <div className="grid gap-6 sm:gap-8 lg:grid-cols-12 lg:items-start">
        <div className="order-2 space-y-5 rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-7 lg:order-none lg:col-span-7">
          <Skeleton className="h-7 w-64 max-w-full" />
          <Skeleton className="h-24 w-full rounded-xl" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-11 w-full rounded-md" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-11 w-full rounded-md" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-11 w-full rounded-md" />
            </div>
          </div>
          <Skeleton className="h-11 w-full rounded-md" />
          <Skeleton className="h-24 w-full rounded-md" />
          <Skeleton className="h-11 w-full rounded-md" />
        </div>
        <div className="order-1 space-y-5 rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-6 lg:sticky lg:top-24 lg:order-none lg:col-span-5">
          <Skeleton className="h-7 w-40" />
          <div className="space-y-3">
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-20 w-full rounded-xl" />
          </div>
          <Skeleton className="h-px w-full" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-12 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}
