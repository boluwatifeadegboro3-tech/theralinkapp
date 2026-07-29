import { forwardRef, useEffect, useState } from "react";

/**
 * Branded splash used for in-app Suspense / auth-hydration fallbacks.
 * Static "Theralink" wordmark on cream with a subtle indeterminate
 * progress sliver underneath. Fades in after ~120ms so sub-frame
 * remounts don't cause a visible flash.
 */
export const SplashScreen = forwardRef<HTMLDivElement>(function SplashScreen(_props, ref) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setVisible(true), 120);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div
      ref={ref}
      className="flex items-center justify-center transition-opacity duration-200"
      style={{
        backgroundColor: "#f7f4ef",
        minHeight: "100dvh",
        opacity: visible ? 1 : 0,
      }}
      aria-hidden="true"
    >
      <div className="flex flex-col items-center gap-5">
        <div
          className="font-display tracking-tight"
          style={{ fontSize: "clamp(28px, 5vw, 40px)", color: "#1a1a1a", fontWeight: 300 }}
        >
          Thera<span style={{ color: "#4a7c6a" }}>link</span>
        </div>
        <div
          className="relative overflow-hidden rounded-full"
          style={{ width: 120, height: 2, backgroundColor: "rgba(74,124,106,0.15)" }}
        >
          <div
            className="absolute inset-y-0 splash-shimmer"
            style={{ width: "40%", backgroundColor: "#4a7c6a", borderRadius: 999 }}
          />
        </div>
      </div>
      <style>{`
        @keyframes splash-shimmer-move {
          0%   { transform: translateX(-120%); }
          100% { transform: translateX(360%); }
        }
        .splash-shimmer {
          animation: splash-shimmer-move 1.4s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
});
