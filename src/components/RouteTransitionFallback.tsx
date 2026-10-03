/**
 * Neutral in-app route-transition fallback — a plain cream surface, no
 * spinner. A spinner reads as a stall; for a route-chunk wait that's
 * typically well under a second, a quiet neutral surface under the existing
 * fade/slide transition (see RouteTransition in App.tsx) feels smoother than
 * a visible loading indicator popping in and out. Deliberately not the
 * branded SplashScreen (wordmark + sweep animation, full 100dvh): that's
 * reserved for the one genuine cold boot. Sized to match DelayedPageLoader's
 * pre-reveal placeholder exactly, so there is no height jump when the timer
 * flips it on.
 */
export function RouteTransitionFallback() {
  return (
    <div
      className="min-h-[60vh]"
      style={{ backgroundColor: "hsl(var(--cream))" }}
      aria-hidden="true"
    />
  );
}
