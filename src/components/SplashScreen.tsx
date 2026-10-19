import { forwardRef } from "react";
import theralinkLogo from "@/assets/theralink-logo.webp";

/**
 * Branded splash used for in-app Suspense / auth-hydration fallbacks.
 * Visually identical to the boot loader in index.html: the two-hearts mark
 * fading/scaling in, then the serif "Theralink" wordmark on cream, with a
 * single drawn sage underline. No dots, no shimmer, no fade gate, so
 * handoff from the HTML loader is seamless.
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
      <img
        src={theralinkLogo}
        alt=""
        width={44}
        height={44}
        decoding="async"
        className="tl-splash-mark"
        style={{ objectFit: "contain", marginBottom: 16 }}
      />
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
        .tl-splash-mark {
          opacity: 0;
          transform: scale(0.85) translateY(6px);
          animation: tl-splash-mark-in 700ms cubic-bezier(0.22, 0.61, 0.36, 1) forwards;
        }
        .tl-splash-wordmark {
          opacity: 0;
          transform: translateY(12px);
          animation: tl-splash-rise 800ms ease-out 150ms forwards;
        }
        .tl-splash-underline {
          position: relative;
          overflow: hidden;
          height: 1.5px;
          width: 100px;
          margin-top: 18px;
          background-color: hsl(var(--sage) / 0.22);
        }
        .tl-splash-underline::after {
          content: '';
          position: absolute;
          top: 0; bottom: 0; left: 0;
          width: 45%;
          background-color: hsl(var(--sage));
          animation: tl-splash-sweep 2.4s cubic-bezier(0.45, 0, 0.55, 1) infinite;
        }
        @keyframes tl-splash-mark-in { to { opacity: 1; transform: scale(1) translateY(0); } }
        @keyframes tl-splash-rise { to { opacity: 1; transform: translateY(0); } }
        @keyframes tl-splash-sweep {
          0%   { transform: translateX(-100%); opacity: 0; }
          20%  { opacity: 1; }
          80%  { opacity: 1; }
          100% { transform: translateX(222%); opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .tl-splash-mark { animation: none; opacity: 1; transform: none; }
          .tl-splash-wordmark { animation: none; opacity: 1; transform: none; }
          .tl-splash-underline::after { animation: none; width: 100%; }
        }
      `}</style>

    </div>
  );
});
