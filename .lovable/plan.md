

## Add Scroll Fade-In Animations to Landing Page

Add an Intersection Observer-based fade-in effect so each section of the landing page gracefully fades in as the user scrolls down.

### Approach

Create a reusable `useFadeInOnScroll` hook (or a wrapper component) that uses the Intersection Observer API to add an opacity + translateY transition when elements enter the viewport. Apply it to each `<section>` on the landing page.

### Changes

**`src/hooks/useFadeInOnScroll.ts`** (new)
- Custom hook returning a `ref` callback
- Uses `IntersectionObserver` with ~10% threshold
- Toggles a CSS class (e.g. `is-visible`) on the element when it enters view

**`src/pages/Landing.tsx`**
- Wrap each major section (Hero, Problem, Solution, How It Works, Benefits, Trust, Social Proof, CTA, Founder) with the fade-in ref
- Initial state: `opacity-0 translate-y-6` with a CSS transition
- On intersect: transition to `opacity-1 translate-y-0`
- Hero section can fade in immediately (no scroll trigger) since it's above the fold
- Stagger child elements slightly where appropriate (e.g. grid cards)

**`src/index.css`**
- Add utility classes for the scroll fade transition:
  - `.fade-section` — starts invisible with slight downward offset, has transition
  - `.fade-section.is-visible` — fully visible, no offset

This approach uses no extra dependencies (pure Intersection Observer), respects `prefers-reduced-motion`, and keeps the effect lightweight.

