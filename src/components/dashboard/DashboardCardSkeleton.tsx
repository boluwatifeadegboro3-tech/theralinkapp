/**
 * One shared loading placeholder for dashboard cards that fetch their own
 * data independently of useDashboardData. Several cards used to `return
 * null` while loading, which meant they inserted their full height into
 * the page the instant their data arrived - each card landing at a
 * different moment made the dashboard feel like it was "popping in" piece
 * by piece. Rendering this instead reserves roughly the right amount of
 * space up front, so the real content fades into a slot that's already
 * there rather than pushing everything below it down.
 */
import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';

export function DashboardCardSkeleton({ lines = 2, className = '' }: { lines?: number; className?: string }) {
  return (
    <Card
      className={`p-5 ${className}`}
      aria-hidden
    >
      <Skeleton className="h-3 w-24 bg-foreground/10 mb-3" />
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          className="h-3 bg-foreground/10 mb-2 last:mb-0"
          style={{ width: i === lines - 1 ? '60%' : '90%' }}
        />
      ))}
    </Card>
  );
}
