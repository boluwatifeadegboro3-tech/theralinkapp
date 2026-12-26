import { forwardRef, useEffect, useState } from "react";
import { BRAND_MASK_URL } from '@/lib/brandMask';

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
  marksOnScreen = 0;
  markLastSeen = -Infinity;
}

// Signing in passes through several waits in a row (session, account, first
// screen). Once the mark is up it stays the mark for all of them, instead of
// changing to a blank frame and back.
const HAND_OVER_MS = 1000;
let marksOnScreen = 0;
let markLastSeen = -Infinity;
const markIsShowing = () => marksOnScreen > 0 || performance.now() - markLastSeen < HAND_OVER_MS;

// Every mark beats on one shared clock, so a new one carries on mid-beat.
const BEAT_MS = 1600;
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
  const [quiet] = useState(() => !branded && hasNavigatedInApp && !markIsShowing());
  const [beat] = useState(() => `-${Math.round(performance.now() % BEAT_MS)}ms`);
  useEffect(() => {
    if (quiet) return;
    marksOnScreen += 1;
    return () => {
      marksOnScreen = Math.max(0, marksOnScreen - 1);
      markLastSeen = performance.now();
    };
  }, [quiet]);
  const words = caption || subcaption;
  if (quiet) {
    return (
      <div
        ref={ref}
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
        <span className="tl-ring" style={{ animationDelay: beat }} />
        <span
          className="tl-splash-mark"
          style={{
            animationDelay: beat,
            WebkitMask: `url(${BRAND_MASK_URL}) center / contain no-repeat`,
            mask: `url(${BRAND_MASK_URL}) center / contain no-repeat`,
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
