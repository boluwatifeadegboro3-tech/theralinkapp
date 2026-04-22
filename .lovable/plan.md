

## Goal
Replace the current landing page visuals with the editorial cream-and-sage design from the prototype: serif Cormorant Garamond display headings, Outfit body, warm cream background, sage/rust accents, dark "problem" section, quote band, and editorial product preview cards. **All existing logic — email capture, FAQ data, footer routes, audience toggle, i18n, signup flow — is reused unchanged.**

## What this is
A skinning + restructuring of the landing page only (`/`). No backend, schema, or auth changes. No other route is touched.

## Scope

### 1. Design tokens (landing-scoped, not global)
Add a `landing-theme` CSS class scoped to the landing page only, defining the prototype's palette as CSS vars:
- `--ll-cream #f7f4ef`, `--ll-warm-white #fdfcfa`, `--ll-ink #1a1714`, `--ll-ink-light #5a5550`, `--ll-ink-muted #9a9390`, `--ll-sage #4a7c6a`, `--ll-sage-light #e8f0ec`, `--ll-rust #c4623a`, `--ll-rust-light #f5ede8`, `--ll-gold #b8975a`, `--ll-border #e8e4de`.
- Two utility font classes: `.font-display` (Cormorant Garamond) and `.font-body` (Outfit).
- Fonts loaded via existing `index.html` async-font pattern (add Cormorant Garamond + Outfit alongside DM Sans/Crimson Pro). Falls back to system serif/sans before load — does not block LCP.
- Lives in `src/index.css` under a new `@layer components` block, gated by the `.landing-theme` parent selector so the rest of the app is untouched.

### 2. New page shell — `src/pages/Landing.tsx` rewrite
Keep the file's data hooks (`useAuth`, redirect to `/dashboard`, referral param capture, analytics, `usePageMeta`) and audience toggle state. Replace the JSX with the editorial layout. Sections, top→bottom:

1. **Sticky nav** — left: serif "Thera·link" wordmark (sage dot). Right (desktop only): "How it works · Features · FAQ · Sign in", plus a pill "Get early access" CTA that scrolls to the hero email form. Mobile: logo + Sign in only (no hamburger — matches prototype).
2. **Hero** (cream bg, soft radial sage/rust glows):
   - Eyebrow pill "For therapists & their clients" (sage-light bg, sage dot).
   - Display headline: *"Therapy doesn't stop when the session ends"* — with the word "stop" italicised in sage (via existing `<em>`).
   - Subheading paragraph (single sentence, mirrors prototype copy).
   - **Existing `<EmailCaptureForm source="landing_hero" />`** — restyled via a new `variant="editorial"` prop (rounded-full input + dark pill button). All submission logic unchanged.
   - Trust line: "Free to start · No credit card · UK-based platform".
   - Right side (md+ only, absolute-positioned): two stacked floating preview cards — "Client check-in · Today 9:14pm" with mood emoji row + tag chips, and "Session prep · Amara Osei" digest card with sage/cream gradient, "6 check-ins since last session", avg mood/stress, and "⚠ High stress flagged" line. Static JSX, no real data.
   - Mobile-only product preview block (replaces the existing `MobileHeroVisual`): the same two preview cards, stacked, full width.
   - Audience toggle preserved but moved to a small text-link pair above the hero email ("I'm a therapist · I'm a client") so it doesn't fight the editorial feel. Selecting "client" swaps subheading copy and the hero CTA target to `/questionnaire` (existing logic).
3. **Social proof bar** — full-width warm-white strip directly under hero: stacked initials avatars (sage, rust, gold, ink), "{N} therapists on the early access list" (uses existing `EARLY_ACCESS_DISPLAY_COUNT`), divider, "🇬🇧 Built for UK private practice", divider, "🔒 GDPR compliant · Encrypted data", divider, "✦ Free during early access". Replaces the current `<SocialProofStrip />` block on the landing page (component file kept for now in case of reuse; not deleted).
4. **Problem — dark section** (`--ll-ink` bg, gold accents):
   - Eyebrow "The gap no one talks about", display H2 "A lot happens between Tuesday and next week".
   - 2×2 grid of 4 problem items (numbered 01–04) using prototype copy: between-session silence / first 10 minutes / progress lost / admin takes over.
5. **How it works — therapist + client side-by-side**:
   - Two cream cards on warm-white bg. Sage badge "◎ For therapists" with display heading "Walk into every session already knowing", paragraph, then a check-list of 5 items (existing therapist benefit copy, lightly edited to match prototype). Rust badge "◇ For clients" mirror with 5 client items.
   - Replaces the current `HowItWorksSection`/`BenefitsSection` for the therapist branch. The client-only branch keeps its existing sub-sections under the toggle (no rewrite needed there).
6. **Quote band** — full-width sage section, large italic serif: *"Better support for the client between sessions. Less mental load for the therapist."* — attribution "The Theralink promise".
7. **Features grid** — cream bg, "Everything in one place" / "The tools therapists actually need", 3×2 grid of 6 feature cards: Session Digest, Mood & Stress Tracking, Session Notes, Alerts, Private & Secure, Progress Records (sage-light icon tile + title + 1–2 sentence body). Static — no new data wiring.
8. **Testimonials** — warm-white bg, "Early feedback / What therapists are saying", 3-card grid using **existing `therapistQuotes` from `src/config/landing.ts`** (still labelled "Early tester" so we don't fabricate). Gold star row, italic body, initials chip + name + role.
9. **FAQ** — keep `<LandingFAQ />` component as-is for data, but wrap it in a new `landing-theme` styled section so the borders/typography match the prototype's stripped-down divider style. No new questions; existing 6 stay.
10. **Final CTA — dark band** (`--ll-ink` bg with sage radial glow): display H2 "Ready to strengthen therapy between sessions?" + subline + **same `<EmailCaptureForm source="landing_final_cta" />`** in a dark `variant="editorial-dark"` (translucent input on dark bg, cream button). Trust line beneath.
11. **Footer** — keep existing `<Footer />` component (already has tagline, contact line, social icons, all legal links). No changes needed.

### 3. EmailCaptureForm — additive variant
Add an optional `variant?: 'default' | 'editorial' | 'editorial-dark'` prop to `EmailCaptureForm.tsx`. Only the wrapper/input/button class names change per variant; **submission, validation, honeypot, success state, edge function call all unchanged**. Default variant stays identical for any other consumer.

### 4. Files

**New**
- `src/components/landing/editorial/EditorialHero.tsx`
- `src/components/landing/editorial/HeroPreviewCards.tsx` (desktop floating + mobile stacked variants)
- `src/components/landing/editorial/EditorialSocialProofBar.tsx`
- `src/components/landing/editorial/ProblemSection.tsx` (dark, 4-item grid)
- `src/components/landing/editorial/HowItWorksDual.tsx` (therapist + client side cards)
- `src/components/landing/editorial/QuoteBand.tsx`
- `src/components/landing/editorial/FeaturesGrid.tsx`
- `src/components/landing/editorial/TestimonialsGrid.tsx`
- `src/components/landing/editorial/FinalCtaDark.tsx`

**Edited**
- `src/pages/Landing.tsx` — full JSX rewrite around existing hooks; wraps everything in `<div className="landing-theme">`.
- `src/components/landing/EmailCaptureForm.tsx` — add `variant` prop.
- `src/index.css` — add `.landing-theme` token block, `.font-display` / `.font-body` utilities, dark-section helpers, fade-up reveal classes (reuses existing `useFadeInOnScroll` hook for scroll reveals).
- `index.html` — add async preload for Cormorant Garamond + Outfit (matches existing async font pattern).
- `src/i18n/locales/en/landing.json` — add new keys: `nav.{howItWorks, features, faq, signIn, getEarlyAccess}`, `hero.{eyebrow, headline, headlineEm, sub, trustLine}`, `socialBar.{counter, uk, gdpr, freeAccess}`, `problem.{eyebrow, headlineA, headlineB, items[1..4].{title, desc}}`, `how.{eyebrow, headline, therapist.{badge, title, body, items[1..5]}, client.{...}}`, `quoteBand.{text, attr}`, `features.{eyebrow, headline, items[1..6].{title, body}}`, `testimonials.{eyebrow, headline}`, `faq.{eyebrow}` (heading exists), `finalCta.{headline, headlineEm, sub, trustLine}`. Other 14 locales fall back to English (existing project pattern).

**Deleted / deprecated**
- None. Old components (`LandingSections.tsx`, `SocialProofStrip.tsx`, `MobileHeroVisual.tsx`) are left in place and simply no longer imported by the new `Landing.tsx`. Removable in a follow-up once the redesign is confirmed.

### 5. Out of scope (explicitly)
- No changes to `/become-therapist`, `/auth`, `/questionnaire`, `/dashboard`, or any other route.
- No backend, schema, RLS, RPC, or edge-function changes.
- No new translations for the 14 non-English locales (English fallback per project convention).
- No real testimonial fabrication — testimonials grid uses the existing config-backed quotes (kept as `Early tester` labels).
- No global font swap — the new serif/sans only applies inside `.landing-theme`. The rest of the app keeps DM Sans / Crimson Pro.
- No removal of the audience toggle — it stays, just visually demoted to a quiet text-link pair.
- No new analytics events (existing `page_view` retained).

## Verification
- Mobile (393×587): hero stacks, preview cards visible inline, no horizontal scroll, FAQ accordion still works, email submit succeeds, footer unchanged.
- Desktop ≥ md: floating preview cards appear on the hero right, dark problem/CTA bands render full-bleed, sage quote band spans full width.
- Email submit (hero + final CTA) inserts into `early_access_signups` and shows success state — same code path as today.
- Switching audience toggle → client: subheading updates, hero CTA button changes to "Get started with Theralink" linking to `/questionnaire`. Therapist sections collapse, existing client sub-sections render under the editorial shell.
- LCP: no regression — fonts async-loaded, hero image still `fetchPriority=high`.
- App routes other than `/` are visually unchanged.

