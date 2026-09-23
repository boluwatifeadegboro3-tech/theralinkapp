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
      style={{ backgroundColor: "hsl(var(--cream))", minHeight: "100dvh" }}
      aria-hidden="true"
      data-tl-splash="true"
    >
      <div
        className="tl-splash-wordmark"
        style={{
          fontFamily:
            "'Cormorant Garamond', Georgia, Cambria, 'Times New Roman', serif",
          fontSize: 32,
          fontWeight: 400,
          color: "hsl(var(--forest))",
          letterSpacing: "1px",
          lineHeight: 1,
        }}
      >
        Theralink
      </div>
      <div className="tl-splash-underline" />
      <style>{`
        .tl-splash-underline {
          position: relative;
          overflow: hidden;
          height: 1.5px;
          width: 100px;
          margin-top: 14px;
          background-color: rgba(74, 124, 106, 0.22);
        }
        .tl-splash-underline::after {
          content: '';
          position: absolute;
          top: 0; bottom: 0; left: 0;
          width: 45%;
          background-color: hsl(var(--sage));
          animation: tl-splash-sweep 1.4s linear infinite;
        }
        @keyframes tl-splash-sweep {
          0%   { transform: translateX(-100%); }
          100% { transform: translateX(222%); }
        }
        @media (prefers-reduced-motion: reduce) {
          .tl-splash-underline::after { animation: none; width: 100%; }
        }
      `}</style>

    </div>
  );
});
