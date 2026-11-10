/**
 * Shared, route-level GSAP loader for the landing page's scroll choreography.
 *
 * GSAP + ScrollTrigger must never ship in the app's main entry chunk — only the
 * Landing route (and nothing else) should pull it in. `loadGsap()` is a plain
 * function, not a module-scope import, and every caller invokes it from inside
 * a `useEffect` (see `useGsapReveal`, `EditorialHero`, `HeroPreviewCards`), so
 * the dynamic `import()` only fires once a landing section actually mounts.
 * The promise is memoized so repeat callers (every section on the page) share
 * one `import()` and one `gsap.registerPlugin(ScrollTrigger)` call.
 */

type GsapModule = typeof import('gsap');
type ScrollTriggerModule = typeof import('gsap/ScrollTrigger');

let modulePromise: Promise<{
  gsap: GsapModule['gsap'];
  ScrollTrigger: ScrollTriggerModule['ScrollTrigger'];
}> | null = null;

export function loadGsap() {
  if (!modulePromise) {
    modulePromise = Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(
      ([gsapModule, scrollTriggerModule]) => {
        const { gsap } = gsapModule;
        const { ScrollTrigger } = scrollTriggerModule;
        gsap.registerPlugin(ScrollTrigger);
        return { gsap, ScrollTrigger };
      },
    );
  }
  return modulePromise;
}

/** Mirrors how ScrollFade.tsx (framer-motion's useReducedMotion) decides this. */
export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
