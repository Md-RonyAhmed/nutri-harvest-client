import { Skeleton } from '@/components/ui/skeleton';

export default function ProductDetailLoading() {
  return (
    <div className="min-h-screen bg-[#F8FAF6]">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <Skeleton className="mb-6 h-5 w-40" />
        <div className="grid gap-8 rounded-2xl border border-[#E4E9DC] bg-white p-6 md:grid-cols-12">
          <div className="md:col-span-6">
            <Skeleton className="aspect-square w-full rounded-2xl" />
          </div>
          <div className="space-y-4 md:col-span-6">
            <Skeleton className="h-8 w-4/5" />
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-12 w-44 rounded-xl" />
            <Skeleton className="h-20 w-full" />
            <div className="flex gap-2">
              <Skeleton className="h-10 w-24 rounded-lg" />
              <Skeleton className="h-10 w-24 rounded-lg" />
            </div>
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
