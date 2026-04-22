

## Goal
Polish the landing page hero (logo, tagline, audience toggle) and rebuild the footer to match the dark editorial layout in the attachment.

## Changes

### 1. Logo wordmark — "Theralink" as one word
Two places use the dotted "Thera·link" lockup. Replace both with a clean two-tone wordmark: **Thera** in ink + **link** in sage, no dot, no separator, rendered as one continuous word.
- `src/pages/Landing.tsx` (sticky nav, line 100–102)
- New footer (see #4)

### 2. Add tagline under the hero logo area
In `EditorialHero.tsx`, add a small italic serif tagline directly under the eyebrow pill (or replace the eyebrow):
- Copy: *"The OS for modern mental healthcare"*
- Style: Cormorant Garamond italic, ~16px, `--ll-ink-light`, sits between the eyebrow and the audience toggle.
- i18n key: `hero.osTagline`.

### 3. Remove the "FOR THERAPISTS & THEIR CLIENTS" eyebrow pill
Delete the entire eyebrow pill block in `EditorialHero.tsx` (lines 27–41). The new tagline from #2 takes its visual slot, so the hero starts with: tagline → audience toggle → headline.

### 4. Bigger, bolder audience toggle
Replace the current text-link pair (lines 43–73) with a **large segmented pill toggle** — two side-by-side pill buttons in a single rounded container:
- Container: cream/white background, 1px sage border, full rounded-full, `inline-flex` so it sits left-aligned on desktop and centers nicely on mobile, `mb-8`.
- Each button: `~h-12`, `px-7`, font-size `15–16px`, `font-medium`, `tracking-tight`.
- **Active** state: solid sage (`var(--ll-sage)`) background, white text, subtle shadow.
- **Inactive** state: transparent background, `--ll-ink-muted` text, hover lifts to `--ll-ink`.
- Smooth 200ms transition between states.
- Both buttons fully accessible (`aria-pressed`, role="tab"-style semantics).
- Labels: "I'm a therapist" · "I'm a client" (unchanged copy).

### 5. New footer — match attachment exactly
Rewrite `src/components/Footer.tsx` to a dark editorial layout:

**Layout (top → bottom)**
- Background: `var(--ll-ink)` (dark), generous padding (`py-16 px-6 md:px-12`).
- **Brand block (top-left)**: 
  - Wordmark "Thera**link**" — Cormorant Garamond, ~32px, "Thera" in cream `#f7f4ef`, "link" in sage `var(--ll-sage)`, no dot.
  - Tagline below: "Support between sessions" — Outfit, 14px, muted cream (`rgba(247,244,239,0.55)`).
- **Three-column link grid** (stacks to single column on mobile, 2 cols ≥sm, 3 cols ≥md):
  - **FOR CLIENTS** — uppercase 12px sage label, then links: *How it works* (`#how-it-works`), *Privacy* (`/privacy-policy`), *Get started* (`/questionnaire`).
  - **FOR THERAPISTS** — *Therapist page* (`/become-therapist`), *Early access* (`/auth`).
  - **LEGAL** — *Privacy Policy* (`/privacy-policy`), *Terms of Use* (`/terms`), *GDPR Statement* (`/dpa`).
  - Link style: 15px Outfit, light cream, hover → sage, generous `space-y-3` between links.
- **Divider**: thin `rgba(247,244,239,0.1)` line, full width.
- **Bottom row**:
  - Centered text: "© 2026 Theralink · Built for therapists and their clients · United Kingdom" — 13px, muted cream.
  - Two pill badges centered below: "🔒 GDPR" and "🇬🇧 UK" — small rounded pills with 1px translucent border, transparent background, 13px cream text, `gap-3`.

**What's removed from the old footer**: reassurance grid (Lock/Cancel/etc), email mailto, social icons, redundant link rows. Keeps the page clean and matches the screenshot.

### 6. i18n keys (English source, others fall back)
Add to `src/i18n/locales/en/landing.json`:
- `hero.osTagline`: "The OS for modern mental healthcare"
- `hero.toggleTherapist`: "I'm a therapist"
- `hero.toggleClient`: "I'm a client"

Add to `src/i18n/locales/en/common.json`:
- `footer.brandTagline`: "Support between sessions"
- `footer.colClients`, `footer.colTherapists`, `footer.colLegal` and the link labels under each (howItWorks, privacy, getStarted, therapistPage, earlyAccess, privacyPolicy, terms, gdprStatement)
- `footer.builtFor`: "Built for therapists and their clients · United Kingdom"
- `footer.badgeGdpr`: "GDPR", `footer.badgeUk`: "UK"

## Files

**Edited**
- `src/pages/Landing.tsx` — fix nav wordmark to one-word "Theralink".
- `src/components/landing/editorial/EditorialHero.tsx` — remove eyebrow pill, add OS tagline, replace audience toggle with prominent segmented pill.
- `src/components/Footer.tsx` — full rewrite to dark three-column editorial footer.
- `src/i18n/locales/en/landing.json` — new keys.
- `src/i18n/locales/en/common.json` — new footer keys.

**Not touched**
- All editorial sections (Problem, HowItWorks, Privacy, FeelingsPreview, Quote, FinalCta), `TheralinkLogo` component, routes, backend, other locales (fall back to English).

## Verification
- Nav and footer both show **Theralink** as one word, "Thera" dark + "link" sage, no dot.
- Hero shows: italic serif tagline "The OS for modern mental healthcare" → big segmented audience toggle → headline. The old "FOR THERAPISTS & THEIR CLIENTS" pill is gone.
- Toggle: two ~48px-tall pill buttons, active one is solid sage with white text, inactive is muted. Tapping each instantly switches the hero copy and downstream sections.
- Footer matches attachment: dark background, Theralink wordmark + "Support between sessions", three labelled columns (FOR CLIENTS / FOR THERAPISTS / LEGAL), divider, centered © line, GDPR + UK pill badges below.
- Mobile (393×587): toggle stays full-width and tappable, footer columns stack to one column, badges remain centered, no horizontal scroll.
- Therapist ↔ client toggle still controls section rendering exactly as today.

