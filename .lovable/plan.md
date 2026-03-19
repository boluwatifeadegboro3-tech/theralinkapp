
## What I'm looking at

The current landing page is a **9-slide swipeable presentation** (`src/pages/Landing.tsx`, 751 lines). The user wants a complete content and positioning overhaul — shifting from "mental health app for individuals" to "therapy support platform for therapists and clients."

The request is to:
1. Replace all copy with the new therapist-first messaging
2. Restructure into 9-10 content sections
3. Switch to a **single scrollable page** (the user wasn't sure — but the new content (founder section, social proof quotes, detailed section descriptions) is much better suited to a scroll page than slides)
4. Update the footer with email, Terms, Contact links

The existing `/privacy-policy` and `/terms` routes already exist. Footer gets email `info@theralinkapp.me` and a Contact link.

---

## Plan

### Approach: Convert slide format → single scrollable page

The new content (10 sections, founder bio, social proof quotes, long-form copy) doesn't fit the swipe-card format. A scrollable page is the correct choice and matches the "clinical / professional" design direction the user wants.

The slide navigation infrastructure (dots, prev/next, touch handlers, keyboard handlers) will be removed entirely. The page becomes a standard `overflow-y-auto` scroll page.

---

## Sections to build (in order)

```text
1. Hero          — New headline, subheadline, 2 CTAs, trust line
2. Problem       — "Therapy doesn't stop when the session ends" + 5 pain bullets
3. Solution      — 3 blocks: Emotional tools / Therapist insights / Better sessions
4. How It Works  — 3 numbered steps (Invite → Engage → Prepare)
5. Therapist Benefits — "Built to support your clinical work" + 5 bullets
6. Trust & Safety — 5 bullet trust signals, GDPR-aware line
7. Social Proof  — 3 anonymised early-therapist quotes
8. Main CTA      — "Make therapy more effective between sessions" + 2 buttons
9. Founder       — Sam Tife founder note
10. Footer        — email + Privacy / Terms / Contact / For Therapists
```

---

## Files to change

**`src/pages/Landing.tsx`** — full rewrite
- Remove all slide/swipe/keyboard/touch logic
- Remove `currentSlide`, `totalSlides`, `goToSlide`, `AnimatePresence` slide container, nav dots, prev/next buttons
- Keep: auth redirect guard, referral code capture, `usePageMeta`, `useAnalytics` (fire single page view)
- Render one long scroll page with the 10 sections above
- Keep the minimal header (Logo + Language selector stays — it's the public page)
- Use the Footer component at the bottom

**`src/components/Footer.tsx`** — update
- Add `info@theralinkapp.me` mailto link
- Add `Terms` link (`/terms`)
- Add `Contact` link (mailto:)
- Keep existing Privacy Policy, For Therapists links

**`src/i18n/locales/en/landing.json`** — update hero + problem sections
- New hero copy
- New problem section copy
(Other sections are new and will live inline in the component for now — no translation keys needed for launch)

---

## Design rules (minimal & calm, clinical)
- Max content width `max-w-2xl` or `max-w-3xl` centered
- Sections separated by generous `py-16 md:py-20` vertical padding
- No card borders on main sections — use `bg-muted/40` tinted backgrounds only where needed
- CheckCircle2 for bullet lists (sage green, already themed)
- Quotes rendered as `<blockquote>` with a left border stripe `border-l-2 border-primary/40`
- Founder section: plain text, italic attribution, no card border
- Steps: numbered circles (existing `gradient-calm` class) + title + short text — no card wrappers
- No framer-motion entrance animations on scroll sections (they can remain on the hero only)
- The 2 CTAs in hero: primary `variant="hero" size="xl"` → `/questionnaire` + secondary `variant="outline" size="xl"` → scrolls to `#how-it-works`

---

## No database changes needed
