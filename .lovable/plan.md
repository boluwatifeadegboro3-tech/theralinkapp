

## Goal
Remove the "Get early access" email-capture flow from the landing page, restore the simpler pre-editorial top section (logo + headline + button CTAs), and keep all the editorial sections from "The gap no one talks about" downward intact.

## Scope

### 1. Remove email capture everywhere on the landing page
- Remove the `EmailCaptureForm` from `EditorialHero.tsx` and replace with the original-style CTA pair:
  - **Therapist** view → primary button "Start using Theralink" → `/auth`, secondary text-link "Sign in" → `/auth?mode=signin`.
  - **Client** view → keeps existing "Get started with Theralink" → `/questionnaire` button (already there).
- Remove the `EmailCaptureForm` from `FinalCtaDark.tsx` and replace with a single primary cream pill button "Start using Theralink" → `/auth` (therapist) — keeps the dark band design, just swaps the form for a button.
- Remove the **"Get early access"** nav pill button in `Landing.tsx` (the one anchored to `#hero-cta`).
- Remove the mid-page email capture in `LandingSections.tsx` therapist final-CTA block (line 285) — replace with the existing `Link to="/become-therapist"` button it already has alongside.

### 2. Restore the simpler "top of Theralink" feel
Edit `EditorialHero.tsx` to drop the editorial-prototype trust line and email form, but keep the editorial typography and layout. Specifically:
- Keep: serif headline, sage eyebrow, audience toggle, sub-paragraph, mobile + desktop preview cards, cream background.
- Replace the email-capture block with two stacked CTAs (button + tiny "Already have an account? Sign in" link).
- Keep the trust micro-line "Free to start · No credit card · UK-based platform" — it's valid without the form.
- Keep `EditorialSocialProofBar` (the "47 therapists on the early access list" strip) **but** soften the wording to "47 therapists exploring Theralink" so it no longer references "early access list" (the i18n key `socialBar.counter` gets a new English value; other locales fall back).

### 3. Keep editorial sections from "The gap no one talks about" downward — unchanged
These render exactly as today, in this order:
- `ProblemSection` (the dark "A lot happens between Tuesday and next week" block)
- `HowItWorksDual` (therapist + client side cards)
- `QuoteBand` ("Better support for the client between sessions…")
- `FeaturesGrid` (6 feature cards)
- `TestimonialsGrid` (early therapist quotes)
- `LandingFAQ` (the existing 6-question accordion)
- `FinalCtaDark` (now button-based, no email form)
- `Footer` (unchanged)

### 4. Don't touch (out of scope)
- `EmailCaptureForm.tsx` — file stays in the codebase for any other future use; just no longer imported by the landing page.
- The `early_access_signups` table and welcome email edge function — left in place; harmless without callers.
- Other routes (`/become-therapist`, `/auth`, `/questionnaire`, `/dashboard`) — unchanged.
- Footer content, FAQ data, and feature copy — unchanged.

## Files to change

**Edited**
- `src/pages/Landing.tsx` — remove the "Get early access" nav button (line ~91-97).
- `src/components/landing/editorial/EditorialHero.tsx` — replace the `EmailCaptureForm` block with the two-button CTA pair; keep everything else.
- `src/components/landing/editorial/FinalCtaDark.tsx` — replace `EmailCaptureForm` with a single cream pill button → `/auth`.
- `src/components/landing/editorial/EditorialSocialProofBar.tsx` — soften copy from "early access list" to "exploring Theralink".
- `src/components/landing/LandingSections.tsx` — in the therapist mid-page final-CTA block, swap `EmailCaptureForm` for the existing `/become-therapist` button (keeps the section, removes the email form).
- `src/i18n/locales/en/landing.json` — update copy keys: `nav.getEarlyAccess` removed from use, `hero.editorialCtaPrimary` ("Start using Theralink"), `hero.editorialCtaSignIn` ("Already have an account? Sign in"), `socialBar.counter` ("{{count}} therapists exploring Theralink"), `finalCta.editorialCtaPrimary` ("Start using Theralink"). Other locales fall back to English (existing project convention).

**Not edited**
- `EmailCaptureForm.tsx`, `early_access_signups` migration, `early-access-welcome.tsx` email template — left as-is.

## Verification
- Landing page `/`: no "Get early access" wording or email input anywhere on the page (hero, mid-page CTA, final CTA, nav).
- Hero shows: eyebrow, audience toggle, serif headline, sub-paragraph, primary "Start using Theralink" button + Sign in link, trust line, preview cards.
- Sections from "The gap no one talks about" through final dark CTA + footer render unchanged in order and styling.
- Final dark CTA shows a cream pill button instead of an email form.
- Nav (desktop) shows only "How it works · Features · FAQ · Sign in" — no pill button on the right.
- Mobile (393×587): hero stacks, preview cards visible inline, no horizontal scroll.
- Audience toggle still swaps client copy and routes the CTA to `/questionnaire`.
- Other routes unchanged.

