import { useMemo } from "react";
import { useWellbeingDimensions } from "@/hooks/useWellbeingDimensions";
import { DimensionCard } from "./DimensionCard";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Renders the user's current wellbeing dimensions as a grid of cards.
 * Honest empty state when the analyzer hasn't produced signals yet.
 */
export function WellbeingDimensionsSection() {
  const { data, loading, error } = useWellbeingDimensions();

  const sorted = useMemo(() => {
    // Show dimensions that need attention first, then improving, then stable.
    const rank = (d: string | null) =>
      d === "worsening" ? 0 : d === "improving" ? 1 : d === "stable" ? 2 : 3;
    return [...data].sort((a, b) => rank(a.direction) - rank(b.direction));
  }, [data]);

  if (loading) {
    return (
      <section className="space-y-3">
        <h2 className="text-base font-semibold">Wellbeing dimensions</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-40 w-full rounded-lg" />
          ))}
        </div>
      </section>
    );
  }

  if (error || sorted.length === 0) {
    return (
      <section className="space-y-2">
        <h2 className="text-base font-semibold">Wellbeing dimensions</h2>
        <p className="text-sm text-muted-foreground">
          Not enough signal yet. Keep checking in and reflecting — dimensions appear once
          Theralink has real evidence to stand on.
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-base font-semibold">Wellbeing dimensions</h2>
        <p className="text-sm text-muted-foreground">
          Built from your check-ins, reflections and tool use — not guesses.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {sorted.map((d) => (
          <DimensionCard key={d.id} dimension={d} />
        ))}
      </div>
    </section>
  );
}
