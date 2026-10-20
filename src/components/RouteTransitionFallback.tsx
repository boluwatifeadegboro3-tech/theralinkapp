/**
 * Neutral in-app route-transition fallback — a plain cream surface. Marked
 * as a splash so the boot loader in index.html stays visible over it on a
 * cold start instead of revealing a blank screen.
 */
export function RouteTransitionFallback() {
  return (
    <div
      className="min-h-[60vh]"
      style={{ backgroundColor: "hsl(var(--cream))" }}
      aria-hidden="true"
      data-tl-splash="true"
    />
  );
}
