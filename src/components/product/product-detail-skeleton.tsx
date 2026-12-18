import { Skeleton } from '@/components/ui/skeleton';

export function ProductDetailSkeleton() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 sm:py-12 space-y-12">
      <div>
        <div className="mb-5 flex items-center gap-2">
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-40" />
        </div>
        <Skeleton className="mb-6 h-5 w-36" />

        <div className="grid gap-8 rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-8 md:grid-cols-12">
          <div className="space-y-3 md:col-span-6">
            <Skeleton className="aspect-square w-full rounded-2xl" />
            <div className="flex items-center gap-3">
              <Skeleton className="h-20 w-20 rounded-xl" />
              <Skeleton className="h-20 w-20 rounded-xl" />
            </div>
          </div>

          <div className="flex flex-col justify-between space-y-5 md:col-span-6">
            <div className="space-y-4">
              <div className="flex gap-2">
                <Skeleton className="h-6 w-32 rounded-full" />
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
              <Skeleton className="h-9 w-4/5" />
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-12 w-48 rounded-xl" />
              <Skeleton className="h-24 w-full rounded-xl" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                <Skeleton className="h-10 w-32 rounded-xl" />
                <Skeleton className="h-10 w-32 rounded-xl" />
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Skeleton className="h-12 w-full rounded-xl" />
                <Skeleton className="h-12 w-full rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <Skeleton className="h-10 w-full rounded-xl" />
                <Skeleton className="h-10 w-full rounded-xl" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
