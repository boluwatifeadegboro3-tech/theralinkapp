import { forwardRef } from "react";

/**
 * Neutral cream frame used for in-app Suspense / auth-hydration fallbacks.
 *
 * Deliberately does NOT render the Theralink wordmark: the branded loader
 * lives in index.html and paints once before React mounts. Re-showing the
 * wordmark here would flash it a second time whenever a lazy route or auth
 * guard suspends, which is what users were seeing.
 */
export const SplashScreen = forwardRef<HTMLDivElement>(function SplashScreen(_props, ref) {
  return (
    <div
      ref={ref}
      className="min-h-screen flex items-center justify-center"
      style={{ backgroundColor: "#f7f4ef" }}
      aria-hidden="true"
    >
      <div className="flex gap-2">
        <span
          className="block h-1.5 w-1.5 rounded-full animate-pulse-gentle"
          style={{ backgroundColor: "#4a7c6a", animationDelay: "0ms" }}
        />
        <span
          className="block h-1.5 w-1.5 rounded-full animate-pulse-gentle"
          style={{ backgroundColor: "#4a7c6a", animationDelay: "200ms" }}
        />
        <span
          className="block h-1.5 w-1.5 rounded-full animate-pulse-gentle"
          style={{ backgroundColor: "#4a7c6a", animationDelay: "400ms" }}
        />
      </div>
    </div>
  );
});
