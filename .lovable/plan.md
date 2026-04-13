

## Add a Branded Loading/Splash Screen

Items 4 (sticky nav + scroll progress) and 5 (testimonial carousel) are **already implemented** from the previous plan. The remaining item is **7 — a branded loading/splash screen**.

### What it does
When the app first loads (while lazy-loaded pages are being fetched), users see a brief, polished splash screen with the TheraLink logo and a subtle animation instead of a blank white page or generic spinner.

### Changes

**New file: `src/components/SplashScreen.tsx`**
- Centered TheraLink logo/wordmark with a gentle fade-in + scale animation
- A subtle pulsing dot or breathing ring animation beneath the logo
- Auto-fades out once content is ready (the `Suspense` fallback handles this naturally)
- Respects `prefers-reduced-motion`

**Edit: `src/App.tsx`**
- Replace the current `Suspense` fallback (likely a blank or simple loader) with the new `SplashScreen` component

### Technical details
- No new dependencies — pure CSS animations
- Uses the existing brand colors (`--primary`, `--background`)
- Since pages are lazy-loaded, the splash screen appears only on the very first load or hard refresh while JS chunks download — typically under 1–2 seconds

