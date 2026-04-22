

## Goal
Adopt a new global design system across the entire app: dark, bold, premium — Syne + DM Sans, near-black layered surfaces, green primary accent, blue client-only accent. Replace the current cream/sage editorial look everywhere.

## Scope
This is a global system change. Every screen — landing, auth, onboarding, client dashboard, therapist console, tools, tracks, settings, modals — inherits the new tokens automatically through CSS variables and Tailwind. Component-level rewrites are scoped to the shared primitives so the cascade does the heavy lifting.

## Design tokens (single source of truth)

### Fonts
- Add Google Fonts in `index.html`: Syne (500/600/700) + DM Sans (400/500/600). Replace the existing DM Sans / Crimson Pro / Cormorant Garamond / Outfit imports.
- `tailwind.config.ts` `fontFamily`:
  - `sans` → `['DM Sans', system-ui, …]` (body default)
  - `display` → `['Syne', 'DM Sans', …]` (headings, labels, buttons, nav)
- Remove `serif` references. Any `font-serif` / `font-display` usage in code defaults to Syne.

### Colour tokens (`src/index.css`)
Rewrite `:root` and `.dark` to a single dark palette (drop the cream landing theme):

```
--background: 142 11% 5%        /* #0a0c0b */
--surface-1: 96 8% 7%           /* #111410 */
--surface-2: 96 11% 9%          /* #161914 */
--surface-3: 96 12% 11%         /* #1c201a */
--card: rgba(255,255,255,0.04)
--card-border: rgba(255,255,255,0.08)
--foreground: 132 8% 92%        /* #e8ede9 */
--muted-foreground: rgba(232,237,233,0.45)
--faint-foreground: rgba(232,237,233,0.2)
--primary: 150 100% 62%         /* #3dffa0 — green */
--primary-foreground: 142 11% 5%
--secondary: 215 100% 70%       /* #65a8ff — blue, client only */
--secondary-foreground: 142 11% 5%
--warning: 14 100% 70%          /* #ff8a65 */
--destructive: 14 100% 70%
--border: rgba(255,255,255,0.08)
--input: 96 12% 11%
--ring: 150 100% 62%
--radius: 1.25rem               /* 20px cards; buttons override to 100px */
```

`.dark` mirrors `:root` (app is dark-only). Light mode is removed as a user-facing option.

### Tailwind extensions
- `borderRadius`: add `pill: '100px'`.
- `boxShadow`: add `glow-green: 0 0 0 1px rgba(61,255,160,0.35), 0 8px 30px -10px rgba(61,255,160,0.25)` and a faint `top-edge: inset 0 1px 0 rgba(61,255,160,0.18)` used on card hover.
- Add `colors.surface.{1,2,3}` and `colors.accent-blue` so client-only screens can opt in via `text-accent-blue` / `bg-accent-blue/10`.

## Shared primitives (the cascade)

### `src/components/ui/button.tsx`
Replace variants:
- `default` (primary): `bg-primary text-primary-foreground rounded-pill font-display font-semibold tracking-tight hover:brightness-110 active:brightness-95 transition`
- `ghost`: `bg-transparent border border-white/10 text-foreground rounded-pill hover:border-primary/60 hover:text-primary`
- `secondary`: blue accent variant for client surfaces (`bg-secondary text-secondary-foreground rounded-pill`)
- `destructive`: warning orange
- Sizes: `sm` (h-9 px-4 text-sm), `default` (h-11 px-6), `lg` (h-12 px-7)
- All buttons use Syne via `font-display`. No more cream/sage colours.

### `src/components/ui/card.tsx`
- Root: `bg-white/[0.04] border border-white/[0.08] rounded-[20px] backdrop-blur-sm`
- Hover state (group): top-edge green hairline via `before:` pseudo-element (`before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-primary/40 before:to-transparent before:opacity-0 group-hover:before:opacity-100 transition`).
- Title uses `font-display`; description uses `font-sans text-muted-foreground`.

### `src/components/ui/input.tsx`, `textarea.tsx`, `select.tsx`
- `bg-[hsl(var(--surface-3))] border border-white/10 rounded-xl text-foreground placeholder:text-white/30`
- Focus: `focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:outline-none`
- Disabled: `opacity-50`

### Navigation shell
- Sticky/fixed nav containers (landing nav in `Landing.tsx`, internal app `Sidebar`/`MobileBottomNav`, therapist `TopBar`, `TracksHeader`, `TherapeuticTools` header):
  - `bg-[hsl(var(--background))]/80 backdrop-blur-xl`
  - Border: `border-b border-transparent` → on scroll add `border-white/[0.08]` (already wired via the existing `scrolled` state on landing; replicate the pattern in app shells with a small `useScrolled()` hook).
  - Active nav item: `text-primary` with a 2px underline glow; inactive: `text-muted-foreground hover:text-foreground`.
  - All nav labels use `font-display` uppercase tracking-wide on landing nav, sentence-case on app nav.

## Landing page rework

### `src/index.css` — `.landing-theme`
Replace the cream/sage `.landing-theme` block with the new dark tokens (so the landing page no longer overrides the global dark system; it just inherits and adds a few landing-only flourishes — e.g. a subtle green radial glow behind the hero).

### `EditorialHero.tsx`
- Background: `bg-background` with a soft radial `bg-[radial-gradient(ellipse_at_top,_rgba(61,255,160,0.12),_transparent_60%)]`.
- Tagline: `font-display italic text-primary/80 tracking-wide` (replaces the current Cormorant italic).
- Audience toggle pill:
  - Container: `bg-white/[0.04] border border-white/[0.08] rounded-pill p-1`
  - Active: `bg-primary text-primary-foreground rounded-pill shadow-glow-green`
  - Inactive: `text-muted-foreground hover:text-foreground`
  - Client-active variant uses `bg-secondary` (blue) instead of green to immediately telegraph the audience switch.
- Headline: `font-display` (Syne) — drop the serif italic span; emphasis word becomes `text-primary` (or `text-secondary` in client mode).
- Primary CTA uses the new pill button. Secondary "Sign in" link in therapist mode uses ghost variant.

### `HeroPreviewCards.tsx`
- Therapist cards: dark surface with green accent dots (`bg-primary` for steady, `bg-warning` for flagged), green "Session prep" eyebrow.
- Client card: dark surface with **blue** accent (selected emoji tile = `bg-secondary/15 ring-1 ring-secondary`), blue feeling chips, lock note in muted text. No green on the client card.

### Editorial sections
Recolour all eight editorial sections (`WhatItIs`, `HowItWorksClient`, `PrivacySection`, `FeelingsPreview`, `FinalCtaClient`, `ProblemSection`, `HowItWorksDual`, `FeaturesGrid`, `TestimonialsGrid`, `LandingFAQ`, `FinalCtaDark`, `QuoteBand`) to:
- Section backgrounds alternate `--background` ↔ `--surface-1` ↔ `--surface-2` (no more warm-white/cream/dark-ink mixing).
- Eyebrows: `font-display uppercase tracking-[0.18em] text-primary/70 text-xs` (or `text-secondary/70` on client sections).
- Display headings: Syne, weight 600, tight tracking.
- Cards inside sections use the shared Card primitive — no per-section glass/cream styles.

### `Footer.tsx`
- Background `bg-background` with a `border-t border-white/[0.08]`.
- "Theralink" wordmark: Syne 600, "Thera" in `text-foreground`, "link" in `text-primary`.
- Column labels: `font-display uppercase tracking-wider text-xs text-primary/70`.
- Links: `text-muted-foreground hover:text-primary`.
- Bottom badges: `border border-white/10 rounded-pill text-xs text-muted-foreground`.

## App-shell rework (everything past `/auth`)

### Client-side surfaces (Dashboard, Tools, Tracks, Progress, Profile, Check-ins, Journal, Spiral)
- All page containers swap any cream/`bg-card` light styles for `bg-background`.
- Any current `bg-primary` (forest green) usage stays — it now resolves to the new neon green via the token swap, so dashboards/CTAs auto-update.
- Add **blue** (`text-secondary` / `bg-secondary/10`) as the client-only highlight: dashboard hero accent, mood selected state, "Your therapist" badges, check-in submit confirmation. Green is reserved for shared/system CTAs (Save, Continue) so brand consistency holds.
- StatCards / mood charts: rebuild surfaces with the Card primitive; chart strokes become `hsl(var(--primary))` (system) or `hsl(var(--secondary))` (client mood line).

### Therapist console (`/therapist` and children)
- Same Card/Button cascade.
- Accent stays **green only** (no blue) so therapists never see the client-only colour.
- Risk/alert pills use `--warning` (#ff8a65) instead of the current rust.
- Sidebar active item: green left-border + `text-primary`.

### Auth + onboarding
- `AuthPage` split panel: dark left brand panel with green wordmark + radial glow, dark right form panel using new Input primitive. Remove gradient cream backgrounds.
- Questionnaire / therapist signup wizard: dark surfaces, progress bar `bg-primary`, step labels in Syne uppercase.

### Modals, toasts, popovers, dialogs (Radix wrappers in `src/components/ui/*`)
- All overlays: `bg-background/80 backdrop-blur-xl`.
- Content panels: surface-2 with `border-white/[0.08]`, 20px radius.
- Toast variants: default = surface, success = green tint, warning = orange tint, destructive = orange tint. No green/red HSL legacy values.

## Removals / cleanup
- Delete the cream/sage `.landing-theme` overrides (replaced by the new dark tokens).
- Drop Crimson Pro / Cormorant Garamond / Outfit font imports from `index.html` and Tailwind.
- Remove the `safety` / `success` / `warning` HSL aliases that conflict with the new palette; map any usage to `--warning` (#ff8a65) or `--primary`.
- Remove any `bg-white`, `bg-cream`, `text-ll-ink` classes left in editorial components — replaced by token classes.
- Light-mode toggle (if exposed in Settings) is hidden; app is dark-only. (Theme persistence keys cleared on next load.)

## Files

**Edited (high-impact, drives the cascade)**
- `index.html` — swap font imports.
- `tailwind.config.ts` — fonts, radius, shadows, colour aliases.
- `src/index.css` — full token rewrite + delete `.landing-theme` cream overrides.
- `src/components/ui/button.tsx`, `card.tsx`, `input.tsx`, `textarea.tsx`, `select.tsx`, `dialog.tsx`, `sheet.tsx`, `popover.tsx`, `dropdown-menu.tsx`, `tabs.tsx`, `badge.tsx`, `toast.tsx`, `sonner.tsx`.
- `src/components/Footer.tsx`, `src/components/MobileBottomNav.tsx`, `src/components/TheralinkLogo.tsx` (recolour glyph to `text-primary`).
- `src/pages/Landing.tsx` + every component under `src/components/landing/editorial/**` — recolour, reuse new primitives, drop cream/sage classes.
- Therapist shell: `src/components/therapist/TopBar.tsx`, `Sidebar.tsx`, dashboard cards under `src/components/therapist/dashboard/**`.
- Auth: `src/pages/Auth.tsx` (and any `AuthLayout`).
- Dashboard surfaces: `src/pages/Dashboard.tsx`, `src/pages/TherapeuticTools.tsx`, `src/components/tracks/TracksHeader.tsx`, `src/components/dashboard/**`.

**Not touched**
- Backend, RLS, edge functions, i18n keys (only visuals change).
- Routing, auth flows, data fetching.
- `src/integrations/supabase/**`, `.env`.

## Verification
- Every page loads with `bg-[#0a0c0b]` base; no white or cream surfaces remain anywhere.
- Headings, buttons, nav labels render in Syne; body copy in DM Sans.
- Primary CTAs are green pills (`#3dffa0`) with dark text and 100px radius across landing, dashboard, therapist console, modals.
- Client-only screens (client dashboard hero, client mood selector, client landing card, client onboarding success) show blue accents (`#65a8ff`); therapist screens never show blue.
- Cards use 20px radius, `rgba(255,255,255,0.04)` fill, `rgba(255,255,255,0.08)` border, with a green top-edge hairline on hover.
- Inputs are dark with green focus ring; placeholders muted.
- Nav is fixed, dark, blurred; border fades in on scroll on both landing and app shells.
- Mobile (393×587): all screens still readable, contrast passes WCAG AA on body text against `#0a0c0b`, no horizontal scroll, bottom nav respects safe-area.
- Landing audience toggle visibly switches accent colour (green → blue) when "I'm a client" is selected.
- Toasts, dialogs, popovers all inherit the new dark surface and primary green focus ring.

