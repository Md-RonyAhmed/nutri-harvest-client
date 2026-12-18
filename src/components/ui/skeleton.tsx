import { cn } from '@/lib/utils';

function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="skeleton"
      className={cn('animate-pulse rounded-lg bg-muted dark:bg-[#23352B]', className)}
      {...props}
    />
  );
}

export { Skeleton };
