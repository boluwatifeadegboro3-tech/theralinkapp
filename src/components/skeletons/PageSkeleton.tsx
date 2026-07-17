import { Skeleton } from "@/components/ui/skeleton";

interface Props {
  /** Number of stacked content lines to render. */
  lines?: number;
  /** Include a header block above the lines. Defaults to true. */
  header?: boolean;
}

/**
 * Generic route-level skeleton. Matches the standard page container so the
 * fallback preserves layout dimensions and avoids CLS when the real page
 * mounts.
 */
export function PageSkeleton({ lines = 4, header = true }: Props) {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6 space-y-6 animate-fade-in" aria-busy="true">
      {header ? (
        <div className="space-y-2">
          <Skeleton className="h-7 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ) : null}
      <div className="space-y-3">
        {Array.from({ length: lines }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full rounded-lg" />
        ))}
      </div>
    </div>
  );
}
