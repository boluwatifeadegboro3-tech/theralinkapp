import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

interface SkeletonCardProps {
  className?: string;
}

export function SkeletonCard({ className }: SkeletonCardProps) {
  return (
    <div className={cn('rounded-xl border border-border bg-card p-6 space-y-4', className)}>
      <div className="flex items-center gap-4">
        <Skeleton className="w-12 h-12 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
      <div className="space-y-2">
        <Skeleton className="h-3" />
        <Skeleton className="h-3 w-5/6" />
      </div>
    </div>
  );
}

export function SkeletonText({ className }: { className?: string }) {
  return <Skeleton className={cn('h-4', className)} />;
}

export function SkeletonAvatar({ className }: { className?: string }) {
  return <Skeleton className={cn('w-10 h-10 rounded-full', className)} />;
}

export function SkeletonButton({ className }: { className?: string }) {
  return <Skeleton className={cn('h-10 rounded-md', className)} />;
}

interface PageLoaderProps {
  variant?: 'dashboard' | 'list' | 'detail' | 'cards';
}

export function PageLoader({ variant = 'dashboard' }: PageLoaderProps) {
  if (variant === 'list') {
    return (
      <div className="space-y-4 animate-fade-in">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center gap-4 p-4 border border-border rounded-lg">
            <SkeletonAvatar />
            <div className="flex-1 space-y-2">
              <SkeletonText className="w-1/3" />
              <SkeletonText className="w-1/2" />
            </div>
            <SkeletonButton className="w-20" />
          </div>
        ))}
      </div>
    );
  }

  if (variant === 'detail') {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-start gap-4">
          <Skeleton className="w-16 h-16 rounded-xl" />
          <div className="flex-1 space-y-2">
            <SkeletonText className="w-1/2 h-6" />
            <SkeletonText className="w-3/4" />
          </div>
        </div>
        <div className="space-y-3">
          <SkeletonText />
          <SkeletonText className="w-5/6" />
          <SkeletonText className="w-4/5" />
        </div>
        <Skeleton className="h-48 rounded-xl" />
      </div>
    );
  }

  if (variant === 'cards') {
    return (
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-in">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  // Dashboard variant (default)
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header skeleton */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <SkeletonText className="w-48 h-8" />
          <SkeletonText className="w-32" />
        </div>
        <SkeletonAvatar className="w-12 h-12" />
      </div>

      {/* Main card */}
      <SkeletonCard className="h-32" />

      {/* Grid of cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <SkeletonCard key={i} />
        ))}
      </div>

      {/* Full width section */}
      <SkeletonCard className="h-48" />
    </div>
  );
}
