import { forwardRef } from "react";

/**
 * In-app fallback that matches the pre-React inline loader background.
 * The initial branded loader lives in index.html so it paints before
 * React mounts; this component is only used for Suspense boundaries
 * after the inline loader has been removed.
 */
export const SplashScreen = forwardRef<HTMLDivElement>(function SplashScreen(_props, ref) {
  return (
    <div
      ref={ref}
      className="min-h-screen flex items-center justify-center"
      style={{ backgroundColor: "#f7f4ef" }}
      aria-hidden="true"
    >
      <div className="flex flex-col items-center gap-4">
        <div
          style={{
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            fontSize: 28,
            fontWeight: 400,
            color: "#1e3a2f",
            letterSpacing: "1px",
            lineHeight: 1,
          }}
        >
          Theralink
        </div>
        <div style={{ height: 1.5, width: 100, backgroundColor: "#4a7c6a" }} />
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
    </div>
  );
});
