import { forwardRef, useState } from "react";
import theralinkLogo from "@/assets/theralink-logo.webp";

/**
 * After the person has moved to a second screen, waits between screens show
 * a plain cream frame instead of the branded logo, so moving around the app
 * reads as one smooth transition. Only the very first load (and screens that
 * ask for it, such as finishing sign-in) shows the Theralink mark.
 */
let hasNavigatedInApp = false;
export function markInAppNavigation() {
  hasNavigatedInApp = true;
}
export function resetInAppNavigationForTests() {
  hasNavigatedInApp = false;
}
export function isQuietSplash() {
  return hasNavigatedInApp;
}

type SplashScreenProps = {
  /** Always show the Theralink mark, even between screens. */
  branded?: boolean;
  /** Optional words under the wordmark, e.g. a welcome while the first plan loads. */
  caption?: string;
  subcaption?: string;
};

/**
 * Branded splash used for in-app Suspense / auth-hydration fallbacks.
 * Visually identical to the boot loader in index.html: the two-hearts mark
 * beating softly with a ripple, above the serif "Theralink" wordmark on
 * cream, so the hand-off from the HTML loader is seamless. The tl-beat and
 * tl-ring keyframes live in index.css.
 */
export const SplashScreen = forwardRef<HTMLDivElement, SplashScreenProps>(function SplashScreen({ branded = false, caption, subcaption }, ref) {
  // Decided once per mount so a wait never switches style halfway through.
  const [quiet] = useState(() => !branded && hasNavigatedInApp);
  const words = caption || subcaption;
  if (quiet) {
    return (
      <div
        ref={ref}
        className="animate-fade-in motion-reduce:animate-none"
        style={{ backgroundColor: "hsl(var(--background))", minHeight: "100dvh" }}
        aria-hidden="true"
        data-tl-splash="quiet"
      />
    );
  }
  return (
    <div
      ref={ref}
      className="flex flex-col items-center justify-center"
      style={{ backgroundColor: "hsl(var(--cream))", minHeight: "100dvh" }}
      aria-hidden={words ? undefined : true}
      role={words ? 'status' : undefined}
      data-tl-splash="true"
    >
      <div className="tl-beat-wrap">
        <span className="tl-ring" />
        <span
          className="tl-splash-mark"
          style={{
            WebkitMask: `url(${theralinkLogo}) center / contain no-repeat`,
            mask: `url(${theralinkLogo}) center / contain no-repeat`,
          }}
        />
      </div>
      <div
        className="tl-splash-wordmark"
        style={{
          fontFamily:
            "'Source Serif 4', Georgia, Cambria, 'Times New Roman', serif",
          fontSize: 32,
          fontWeight: 400,
          color: "hsl(var(--forest))",
          letterSpacing: "1px",
          lineHeight: 1,
        }}
      >
        Theralink
      </div>
      {caption && <p className="mt-8 px-6 text-center font-display text-[22px] leading-tight text-foreground">{caption}</p>}
      {subcaption && <p className="mt-2 max-w-sm px-6 text-center text-[15px] text-muted-foreground">{subcaption}</p>}
      <style>{`
        .tl-beat-wrap { position: relative; width: 128px; height: 128px; margin-bottom: 8px; }
        .tl-splash-mark {
          width: 128px; height: 128px; display: block;
          background-color: hsl(var(--forest));
          animation: tl-beat 1.6s ease-in-out infinite;
        }
        .tl-ring {
          position: absolute; inset: 26px; border-radius: 50%;
          border: 2px solid hsl(var(--forest)); opacity: 0;
          animation: tl-ring 1.6s ease-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .tl-splash-mark { animation: none; }
          .tl-ring { display: none; }
        }
      `}</style>
    </div>
  );
});
