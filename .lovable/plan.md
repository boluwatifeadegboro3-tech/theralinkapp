

## Landing Page Improvements — Comprehensive Plan

Based on my review, here are the key improvements grouped into actionable changes:

### 1. Hero Section — Stronger Visual Impact
- Reduce background overlay from `bg-background/80` to `bg-background/60` so the therapy room image is more visible
- Auto-select "therapist" as the default audience instead of `null`, so users see relevant content immediately
- Add subtle parallax effect: background moves slower than content on scroll using a simple `transform: translateY` tied to scroll position

### 2. Hover Micro-Interactions
- Add `hover:scale-105 hover:shadow-md transition-all duration-200` to solution cards and benefit block cards
- Add `hover:shadow-lg hover:-translate-y-0.5 transition-all` to CTA buttons (the `hero` variant)
- Add subtle border glow on hover for trust point items and quote blockquotes

### 3. Visual Variety — Break Section Monotony
- Solution cards: wrap in bordered cards with subtle shadow instead of plain `flex-col` divs
- How It Works: add a connecting vertical line between the numbered steps
- Testimonials: convert from stacked blockquotes to a horizontal auto-scrolling carousel with dot indicators
- Founder section: add a subtle left accent border and card wrapper for visual distinction

### 4. Sticky Nav with Scroll Progress Bar
- Add a thin (2px) primary-colored progress bar below the header that fills left-to-right based on scroll position
- Uses a simple `useEffect` with scroll listener, updating a CSS `scaleX` transform

### 5. Staggered Fade-In for Child Elements
- In grid sections (solution blocks, benefit cards), add incremental `transition-delay` (e.g. 100ms, 200ms, 300ms) to each child so they cascade in rather than appearing all at once

### Files to Change

- **`src/pages/Landing.tsx`** — All structural/component changes (hero overlay, default audience, card styles, carousel, parallax, stagger delays, scroll progress)
- **`src/index.css`** — Add scroll progress bar styles, hover utility classes
- **`src/hooks/useScrollProgress.ts`** (new) — Hook returning scroll percentage (0-1) for the progress bar
- **`src/hooks/useParallax.ts`** (new) — Simple hook for parallax offset based on scroll position

No new dependencies required — all pure CSS transitions and vanilla JS scroll listeners.

