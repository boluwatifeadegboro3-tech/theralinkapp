import { Loader2 } from "lucide-react";

/**
 * Neutral in-app route-transition fallback — a plain cream surface with a
 * small, quiet spinner. Deliberately not the branded SplashScreen (wordmark
 * + sweep animation, full 100dvh): that's reserved for the one genuine cold
 * boot. Sized to match DelayedPageLoader's pre-reveal placeholder exactly,
 * so there is no height jump when the timer flips it on.
 */
export function RouteTransitionFallback() {
  return (
    <div
      className="min-h-[60vh] flex items-center justify-center"
      style={{ backgroundColor: "hsl(var(--cream))" }}
      aria-hidden="true"
    >
      <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
    </div>
  );
}
