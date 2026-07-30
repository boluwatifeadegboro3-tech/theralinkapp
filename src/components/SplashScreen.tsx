import { forwardRef } from "react";

/**
 * Branded splash used for in-app Suspense / auth-hydration fallbacks.
 * Visually identical to the boot loader in index.html: serif "Theralink"
 * wordmark on cream with a single drawn sage underline. No dots, no
 * shimmer, no fade gate. so handoff from the HTML loader is seamless.
 */
export const SplashScreen = forwardRef<HTMLDivElement>(function SplashScreen(_props, ref) {
  return (
    <div
      ref={ref}
      className="flex flex-col items-center justify-center"
      style={{ backgroundColor: "#f7f4ef", minHeight: "100dvh" }}
      aria-hidden="true"
    >
      <div
        className="tl-splash-wordmark"
        style={{
          fontFamily:
            "'Cormorant Garamond', Georgia, Cambria, 'Times New Roman', serif",
          fontSize: 32,
          fontWeight: 400,
          color: "#1e3a2f",
          letterSpacing: "1px",
          lineHeight: 1,
        }}
      >
        Theralink
      </div>
      <div className="tl-splash-underline" />
      <style>{`
        .tl-splash-underline {
          height: 1.5px;
          width: 100px;
          margin-top: 14px;
          background-color: #4a7c6a;
          transform-origin: center;
          animation: tl-splash-breathe 1.8s ease-in-out infinite;
        }
        @keyframes tl-splash-breathe {
          0%, 100% { transform: scaleX(0.35); opacity: 0.55; }
          50%      { transform: scaleX(1);    opacity: 1; }
        }
        @media (prefers-reduced-motion: reduce) {
          .tl-splash-underline { animation: none; }
        }
      `}</style>
    </div>
  );
});
