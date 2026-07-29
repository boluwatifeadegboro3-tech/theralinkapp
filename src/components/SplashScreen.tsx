import { forwardRef } from "react";

/**
 * Branded splash used for in-app Suspense / auth-hydration fallbacks.
 * Renders the Theralink wordmark on cream with a subtle pulse.
 */
export const SplashScreen = forwardRef<HTMLDivElement>(function SplashScreen(_props, ref) {
  return (
    <div
      ref={ref}
      className="min-h-screen flex items-center justify-center"
      style={{ backgroundColor: "#f7f4ef" }}
      aria-hidden="true"
    >
      <div
        className="font-display tracking-tight animate-pulse-gentle"
        style={{ fontSize: "clamp(28px, 5vw, 40px)", color: "#1a1a1a", fontWeight: 300 }}
      >
        Thera<span style={{ color: "#4a7c6a" }}>link</span>
      </div>
    </div>
  );
});
