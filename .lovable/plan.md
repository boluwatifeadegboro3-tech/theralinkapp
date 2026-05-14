## Plan

Six discrete changes. No new tables, no migrations, mostly copy + small UI fixes.

### 1. Quick Check-in option

On the Check-in entry screen, add a second option above (or alongside) the current full check-in: **"Quick check-in"** — routes to the original short flow (mood + 1 tag, ~10 seconds). The current longer flow stays as **"Full check-in"**.

- Edit `src/pages/CheckIn.tsx` (or its entry component) to show two cards: Quick / Full.
- Quick = mood emoji selector + save → straight back to dashboard.
- Full = existing multi-step (mood → tags → stress → reflection → suggestion).
- Both write to the same `mood_logs` table; Quick simply skips optional fields.

### 2. Fix header overlap (attachment 1 — `/therapists` page)

The "Find a Therapist" pill is overlapping the THERALINK wordmark and the Back button.

- Locate the marketplace/therapists header (likely `src/pages/TherapistMarketplace.tsx` or a shared header).
- Restructure to a clean 3-zone bar: **left** = back arrow + "Back", **center** = THERALINK logo, **right** = page title pill ("Find a Therapist") OR move the pill to a row beneath the header.
- Add `gap-4`, `flex-nowrap`, and `min-w-0` / `truncate` so nothing collides on 393px viewports.

### 3. Fix Capture This sheet (attachment 2)

The sheet header shows a doubled-X close icon and the title sits flush to the edge.

- In `src/components/dashboard/CaptureFab.tsx`, replace the close icon with a single `X` from lucide (the current one is rendering as overlapping glyphs — likely two icons stacked or a custom SVG bug).
- Add proper padding (`px-5 py-4`) to the sheet header and a thin border-bottom for separation.

### 4. Disable the "new sign-in" email (attachment 3)

User no longer wants the new-device alert email.

- Locate the trigger: `supabase/functions/send-new-device-alert/index.ts` and any caller (likely the auth state listener in `src/lib/auth.tsx` or a server-side hook).
- Remove the call site so the email is never enqueued. Leave the function file in place but unused (safer than deleting; can be re-enabled later).
- Also remove any UI surface that mentions "we'll email you on new sign-ins" if present in Settings.

### 5. Client landing wording (per PDF)

Edit `src/components/landing/editorial/EditorialHero.tsx` and the client view components (`WhatItIs`, `HowItWorksClient`, `FinalCtaClient`, etc.) so the **client side** of the landing page reads:

- **Hero headline:** "A quieter place for the days *between*."
- **Hero subline:** "Whether you're in therapy or just looking after yourself."
- **Hero body:** "For the days that feel heavy. The thoughts that won't settle. The moments you just need somewhere to land. Theralink is a private space to check in, reflect, and find your way through what you're carrying — one small moment at a time."
- **Role tag:** "FOR ME"
- **Button:** "I need support" (replaces "I'm a client")
- **Card description:** "You don't have to be in therapy to use Theralink. You just have to be a person carrying something — and want somewhere quieter than your own head to put it down."
- **Feature list (5 bullets):** private check-in space / reflection prompts / six small moments / Thera AI companion / crisis support one tap away (exact wording from PDF).
- **Reassurance callout** (sage-pale bg, italic Cormorant, near bottom): *"If you have a therapist, you can connect them. If you don't, that's okay too."*
- **CTA:** "Start with Theralink →" + "Already have an account? Sign in"

Design unchanged — palette, fonts, layout all stay the same.

### 6. Therapist landing wording (provided)

Edit the therapist view of the landing page (the components rendered when `audience === 'therapist'` in `src/pages/Landing.tsx`) so they read:

- **Hero headline:** "The operating system for modern therapy practices."
- **Hero subline:** "Run your practice. Clear the admin desk. Support your clients between sessions."
- **Hero body:** "Theralink handles bookings, notes, and client management end to end — and adds something no other practice tool has: a quiet, secure layer that supports your clients in the days between sessions, so you walk in already knowing."
- **Role tag:** "For practitioners"
- **Button:** "I'm a therapist"
- **Card description:** "A modern practice runs on more than calendars and notes. Theralink brings the whole thing together — and gives you the layer between sessions you've never had."
- **Feature list (6 bullets):** bookings/appointments/clients in one place; quiet notes that handle themselves; pre-session summary; Quiet Mode boundary protection; safeguarding flags break through; clinical responsibility stays with you.
- **Reassurance callout:** *"Theralink doesn't assess, diagnose, or intervene. It supports your work — never replaces it."*
- **CTA:** "For therapists →"

### Technical notes

- All copy lives in `src/i18n/locales/en/landing.json` (and is referenced via `t()` in components). I'll update **English only**; other locales keep their existing strings until you ask for re-translation.
- Where a component currently hardcodes English fallbacks (e.g. `t('hero.headline', 'old text')`), I'll update both the JSON value and the inline fallback.
- No DB changes. No new routes.

### Out of scope

- No re-translation of the 14 other locales.
- No deletion of the `send-new-device-alert` edge function file (just unwired).
- No design/layout changes — only copy + the two small UI bug fixes in items 2 and 3.
