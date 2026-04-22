

## Goal
Adopt a single warm, editorial design system across every screen — landing, auth, onboarding, client dashboard, therapist console, tools, tracks, settings, modals, toasts. Cream backgrounds, Cormorant Garamond + Outfit, sage green primary, rust secondary, gold for italic accents. No dark surfaces anywhere.

## Design tokens (single source of truth)

### Fonts (`index.html` + `tailwind.config.ts`)
- Replace current font imports with Cormorant Garamond (300/400/500, italic 300/400) + Outfit (300/400/500/600).
- Tailwind `fontFamily`:
  - `sans` → `['Outfit', system-ui, …]` (default body)
  - `display` → `['Cormorant Garamond', 'Georgia', serif]` (headings)
- Drop Syne, DM Sans, Crimson Pro, Cormorant alt — single source.

### Colour tokens (`src/index.css`)
Rewrite `:root` (and mirror in `.dark` so dark mode is neutralised — app is light/cream only):

```
--background: 36 35% 95%        /* #f7f4ef cream */
--surface-warm: 36 50% 98%      /* #fdfcfa warm white */
--card: 0 0% 100%               /* #ffffff */
--card-border: 33 18% 87%       /* #e8e4de */
--foreground: 28 11% 9%         /* #1a1714 ink */
--muted-foreground: 30 5% 33%   /* #5a5550 */
--faint-foreground: 30 4% 58%   /* #9a9390 */
--primary: 156 27% 39%          /* #4a7c6a sage */
--primary-foreground: 0 0% 100%
--secondary: 16 53% 49%         /* #c4623a rust */
--secondary-foreground: 0 0% 100%
--gold: 36 36% 54%              /* #b8975a */
--warning: 16 53% 49%
--destructive: 16 53% 49%
--ink: 28 11% 9%                /* dark button bg */
--border: 33 18% 87%
--input: 36 50% 98%
--ring: 156 27% 39%
--radius: 1.25rem               /* 20px cards; pill buttons override */
```

### Tailwind extensions
- `borderRadius.pill = 100px`, `borderRadius.lg = 20px`, `borderRadius.xl = 24px`.
- `colors.gold`, `colors.ink`, `colors.surface-warm`, `colors.card-border` aliases.
- `boxShadow.soft = 0 1px 2px rgba(26,23,20,0.04), 0 8px 24px -12px rgba(26,23,20,0.08)`.

## Shared primitives (drives the cascade)

### `src/components/ui/button.tsx`
- `default`: `bg-ink text-white rounded-pill font-sans font-semibold tracking-tight hover:bg-primary transition-colors` (dark → sage on hover).
- `secondary` / `ghost`: transparent, 1.5px `border-card-border`, `text-muted-foreground`, hover `text-foreground border-primary/40`.
- `destructive`: `bg-secondary text-white` (rust).
- `link`: sage underline.
- Sizes: `sm h-9 px-4`, `default h-11 px-6`, `lg h-12 px-7`. All Outfit 500/600.

### `src/components/ui/card.tsx`
- `bg-card border-[1.5px] border-card-border rounded-[20px] shadow-soft`.
- Title: `font-display font-light text-2xl tracking-tight`.
- Description: `font-sans text-muted-foreground`.

### `src/components/ui/input.tsx`, `textarea.tsx`, `select.tsx`
- `bg-surface-warm border-[1.5px] border-card-border rounded-xl text-foreground placeholder:text-faint-foreground font-sans`.
- Focus: `focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 outline-none`.

### Badge / chip
- Sage variant: `bg-primary/10 text-primary border border-primary/20 rounded-pill text-xs px-3 py-1 font-sans font-medium`.
- Rust variant: same with `secondary`.
- Gold variant for editorial accents.

### Navigation shells
- Landing nav, app `Sidebar`, `MobileBottomNav`, therapist `TopBar`, `TracksHeader`, `CirclesHeader`:
  - `bg-background/85 backdrop-blur-xl`, border `border-b border-transparent`, on scroll → `border-card-border` (reuse existing `scrolled` pattern; add `useScrolled()` hook for app shells that lack it).
  - Active nav item: `text-primary` with 2px sage underline; inactive: `text-muted-foreground hover:text-foreground`.
  - Labels: Outfit, sentence-case in app, uppercase tracking-wide on landing section labels.

## Typography conventions (utility classes added to `index.css`)

```
.h-display   → font-display font-light text-5xl md:text-6xl leading-[1.05] tracking-tight
.h-section   → font-display font-light text-3xl md:text-4xl leading-tight
.h-italic-gold → font-display italic text-gold (used inside headings for emphasis)
.eyebrow     → font-sans uppercase text-[11px] tracking-[0.12em] text-primary
.body-lg     → font-sans font-light text-base md:text-lg text-muted-foreground leading-relaxed
.body        → font-sans font-normal text-sm md:text-base text-muted-foreground
```

All headings across pages migrate to `.h-display` / `.h-section`; all eyebrows to `.eyebrow`. Italic emphasis in headings uses `<em class="h-italic-gold">…</em>`.

## Landing page rework

### `.landing-theme` in `src/index.css`
Delete the previous cream/sage editorial overrides and the dark variant — `.landing-theme` simply re-exports the global tokens (no fork). Landing-only flourish: a soft gold radial wash behind the hero (`bg-[radial-gradient(ellipse_at_top,_rgba(184,151,90,0.08),_transparent_60%)]`).

### `EditorialHero.tsx`
- Background: `bg-background` + radial gold wash.
- Tagline: `.eyebrow` ("THE OS FOR MODERN MENTAL HEALTHCARE") + italic gold subline beneath.
- Audience toggle: pill container `bg-card border-[1.5px] border-card-border rounded-pill p-1`; active `bg-ink text-white rounded-pill`; inactive `text-muted-foreground hover:text-foreground`. Both audiences use the same colours (no green/blue swap — kept consistent).
- Headline uses `.h-display`; emphasis word wrapped in `.h-italic-gold`.
- Primary CTA → new pill button (dark→sage on hover).

### `HeroPreviewCards.tsx`
- Therapist cards: white surfaces, sage dots for steady, gold for mixed, rust for flagged. Eyebrows `.eyebrow`.
- Client card: white surface, selected emoji tile = `bg-primary/10 ring-1 ring-primary`, sage feeling chips, lock note in muted serif italic. No blue anywhere.

### Editorial sections
Recolour every editorial section (`WhatItIs`, `HowItWorksClient`, `PrivacySection`, `FeelingsPreview`, `FinalCtaClient`, `ProblemSection`, `HowItWorksDual`, `FeaturesGrid`, `TestimonialsGrid`, `LandingFAQ`, `FinalCtaDark`, `QuoteBand`):
- Section backgrounds alternate `--background` ↔ `--surface-warm` ↔ `--card`. Drop all dark-ink / black sections — replace `FinalCtaDark` and `PrivacySection` dark backgrounds with cream + sage radial accent.
- Eyebrows → `.eyebrow`. Display headings → `.h-display` / `.h-section`. Italic emphasis → `.h-italic-gold`.
- Cards inside sections use the shared Card primitive.

### `Footer.tsx`
- Background `bg-surface-warm`, top border `border-card-border`.
- "Theralink" wordmark: Cormorant Garamond 400, "Thera" in `text-foreground`, "link" in `text-primary`.
- Column labels: `.eyebrow`. Links: `text-muted-foreground hover:text-primary`.
- Bottom badges: rounded-pill, 1.5px border, `text-muted-foreground`.

## App-shell rework

### Client surfaces (Dashboard, Tools, Tracks, Progress, Profile, Check-ins, Journal, Spiral, AI chat)
- Page containers: `bg-background`. Section backgrounds alternate cream ↔ warm-white.
- All cards inherit the new Card primitive automatically.
- Mood/risk indicators: sage = steady, gold = mixed, rust = flagged. No blue.
- Charts: stroke `hsl(var(--primary))` (sage); secondary series `hsl(var(--gold))`; alert series `hsl(var(--secondary))`.
- "Recommended next step" cards keep dark-ink CTA pill (hover sage).

### Therapist console (`/therapist` and children)
- Same Card/Button cascade.
- Risk severity: green (sage) = stable, gold = mixed, rust = high. Replaces the previous red/amber/green mix.
- Sidebar active item: sage left-border + `text-primary`. TopBar uses cream backdrop blur.

### Auth + onboarding
- `AuthPage` split panel: warm-white left brand panel with sage wordmark + gold radial wash; cream right form panel using new Input primitive.
- Questionnaire / therapist signup wizard: cream surfaces, progress bar `bg-primary`, step labels `.eyebrow`. Buttons use the dark-ink → sage pill.

### Modals, dialogs, popovers, toasts (Radix wrappers)
- Overlays: `bg-ink/30 backdrop-blur-sm`.
- Content panels: white surface, 20px radius, 1.5px `border-card-border`, `shadow-soft`.
- Toast variants: default = white, success = sage tint, warning/destructive = rust tint. Drop dark surfaces.

## Removals / cleanup
- Delete the previous dark / Syne / neon-green design tokens.
- Remove Syne, DM Sans, Crimson Pro, alt-Cormorant font imports and Tailwind references.
- Remove `bg-black`, `bg-[#0a0c0b]`, `text-white`-as-default classes from app components (white text now reserved for dark-ink buttons only).
- Hide the dark-mode toggle in Settings; clear stored theme preference on next load.
- Remove the legacy `safety` / `success` / `warning` HSL aliases that conflict — map usages to `--primary` (sage) for success, `--gold` for caution, `--secondary` (rust) for alert.

## Files

**Edited (high-impact, drives the cascade)**
- `index.html` — swap font imports to Cormorant Garamond + Outfit only.
- `tailwind.config.ts` — fonts, radius (`pill`, `lg=20px`, `xl=24px`), colour aliases (`gold`, `ink`, `surface-warm`, `card-border`), `shadow-soft`.
- `src/index.css` — full token rewrite, delete dark `.landing-theme`, add typography utilities (`.h-display`, `.h-section`, `.h-italic-gold`, `.eyebrow`, `.body-lg`, `.body`).
- `src/components/ui/button.tsx`, `card.tsx`, `input.tsx`, `textarea.tsx`, `select.tsx`, `dialog.tsx`, `sheet.tsx`, `popover.tsx`, `dropdown-menu.tsx`, `tabs.tsx`, `badge.tsx`, `toast.tsx`, `sonner.tsx`, `alert.tsx`.
- `src/components/Footer.tsx`, `src/components/MobileBottomNav.tsx`, `src/components/TheralinkLogo.tsx` (sage glyph).
- `src/pages/Landing.tsx` + every component under `src/components/landing/editorial/**` — recolour to cream/sage/gold/rust, reuse new primitives, drop dark sections.
- Therapist shell: `src/components/therapist/TopBar.tsx`, `Sidebar.tsx`, dashboard cards in `src/components/therapist/dashboard/**`.
- Auth: `src/pages/Auth.tsx` and `AuthLayout` (if present).
- Client surfaces: `src/pages/Dashboard.tsx`, `src/pages/TherapeuticTools.tsx`, `src/pages/Profile.tsx`, `src/pages/Progress.tsx`, `src/components/tracks/TracksHeader.tsx`, `src/components/circles/CirclesHeader.tsx`, `src/components/dashboard/**`, AI chat surfaces.

**Not touched**
- Backend, RLS, edge functions, i18n keys, routing, auth flows, data fetching.
- `src/integrations/supabase/**`, `.env`.

## Verification
- Every page loads on `#f7f4ef` cream; no dark or harsh-white surfaces remain.
- Headings render in Cormorant Garamond (light/300–400); body in Outfit. Italic emphasis inside headings shows in gold (#b8975a).
- Eyebrows: 11px Outfit uppercase, 0.12em tracking, sage.
- Primary buttons: dark-ink #1a1714 background, white text, 100px radius; hover transitions to sage. Visible across landing, dashboard, therapist console, modals, auth.
- Cards: white, 1.5px #e8e4de border, 20px radius, soft shadow.
- Inputs: warm-white, 1.5px border, sage focus ring.
- Navigation: fixed, cream + blur, border fades in on scroll on landing and app shells.
- Mood/risk indicators use sage / gold / rust only — no blue, no neon green, no red.
- Toggle therapist ↔ client on landing: same warm palette, no accent colour swap; section content still switches.
- Mobile (393×587): all screens readable, 4.5:1 contrast on body text against cream, no horizontal scroll, bottom nav respects safe-area.
- Toasts, dialogs, popovers all inherit the cream/white surface system with sage focus ring.

