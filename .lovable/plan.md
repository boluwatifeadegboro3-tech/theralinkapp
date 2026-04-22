

## Goal
Build a dedicated client-view editorial layout for the landing page (when the audience toggle is set to "I'm a client"). Same cream/sage palette and editorial typography as the therapist page, but fully client-rewritten copy and a client-specific section order. All CTAs go to `/questionnaire`.

## Scope

### 1. Section order (client view only)
When `audience === 'client'`, render this stack instead of the therapist editorial sections:

1. **EditorialHero (client)** — already exists, just refine copy. Eyebrow: "For anyone in or seeking therapy". Headline: *"You don't have to wait until next week"* (with "wait" italicised in sage). Sub: "Theralink is a gentle space to check in, reflect and feel supported between sessions — whether or not you have a therapist right now." Single primary CTA "Get started" → `/questionnaire`. No "Sign in" link. Existing preview cards stay.
2. **WhatItIs** *(new)* — warm-white band. Eyebrow "What Theralink is". Display H2: *"A quiet companion between sessions."* Three short paragraphs, no grid: (a) what it is, (b) what it isn't (not a crisis service, not a replacement for therapy), (c) reassurance that it works with or without a therapist invite.
3. **HowItWorksClient** *(new)* — cream band, 3-step horizontal grid (1·2·3). Steps:
   - **01 · Check in when you need to** — "Two-minute mood and feeling check-ins, whenever something comes up."
   - **02 · Reflect in your own words** — "A private space to put down what's hard, what's helped, what you noticed."
   - **03 · Carry it into your next session** — "If you have a therapist on Theralink, what you share gives them gentle context. If not, it's still yours to keep."
4. **PrivacySection** *(new)* — dark `--ll-ink` band, gold accents (mirrors the therapist `ProblemSection` look so it feels cohesive). Eyebrow "Private by design". Headline: *"What you write stays yours."* Three short reassurance items in a row: "Encrypted and stored in the UK", "You choose what (if anything) to share with a therapist", "Delete anything, anytime — including your whole account".
5. **FeelingsPreview** *(new)* — warm-white band. Eyebrow "A look inside". Display heading "How a check-in feels". Single centred preview card (reusing the mood-emoji + tag-chip style from `HeroPreviewCards`) with placeholder timestamp + emoji row + tags ("anxious · tired · overwhelmed") + a one-line reflection quote. Static, decorative.
6. **QuoteBand (client variant)** — reuse existing `QuoteBand` component but pass override copy via i18n: *"Somewhere to put it down — even when no one's there to listen yet."* Attribution: "What clients tell us".
7. **FinalCtaClient** *(new)* — dark `--ll-ink` band with sage radial glow (same shell as `FinalCtaDark`). Headline: *"You don't have to hold it all on your own."* Sub: "Start your private space — it takes under two minutes." Cream pill button "Get started" → `/questionnaire`. Trust line: "Free for clients · No credit card · UK-based".
8. **Footer** — keep existing `<Footer />`. Unchanged.

### 2. What gets removed from the client view
- The current `LandingSections` block that renders under the client branch (FeaturesSection, BenefitsSection, etc.) is no longer used for the client toggle. Component file stays; just no longer imported by the client branch in `Landing.tsx`.
- No `EditorialSocialProofBar` on the client view (the "47 therapists exploring Theralink" copy is therapist-focused). Replaced visually by the warm WhatItIs section directly under the hero.
- No `ProblemSection` (therapist pain points), no `HowItWorksDual` (therapist/client split — already covered by client-only `HowItWorksClient`), no `FeaturesGrid` (therapist tools), no `TestimonialsGrid` (therapist quotes), no `LandingFAQ` on client view (FAQ is therapist-objection focused; can be added later if needed).

### 3. Therapist view — unchanged
The therapist branch keeps everything exactly as it is today (hero → social bar → problem → how-it-works dual → quote → features → testimonials → FAQ → final CTA → footer). No regressions.

### 4. Files

**New**
- `src/components/landing/editorial/client/WhatItIs.tsx`
- `src/components/landing/editorial/client/HowItWorksClient.tsx`
- `src/components/landing/editorial/client/PrivacySection.tsx`
- `src/components/landing/editorial/client/FeelingsPreview.tsx`
- `src/components/landing/editorial/client/FinalCtaClient.tsx`

**Edited**
- `src/pages/Landing.tsx` — replace the current client branch (`LandingSections`) with the new client-only stack.
- `src/components/landing/editorial/EditorialHero.tsx` — soften client copy (new headline + sub), drop the "Sign in" link in client mode, single primary "Get started" CTA.
- `src/components/landing/editorial/QuoteBand.tsx` — accept optional `text` / `attribution` props so the client view can pass a different quote without forking the component.
- `src/i18n/locales/en/landing.json` — add new client-namespaced keys: `clientHero.{eyebrow, headline, headlineEm, sub, cta}`, `whatItIs.{eyebrow, headline, body1, body2, body3}`, `howItWorksClient.{eyebrow, headline, steps[1..3].{title, body}}`, `privacy.{eyebrow, headline, items[1..3]}`, `feelingsPreview.{eyebrow, headline, time, reflection}`, `quoteBandClient.{text, attr}`, `finalCtaClient.{headline, sub, cta, trustLine}`. Other locales fall back to English.

**Not touched**
- `EmailCaptureForm`, all therapist-view components, Footer, FAQ, routes, backend, RLS.

### 5. Visual style
- Same `.landing-theme` tokens (cream / sage / rust / ink / gold).
- Cormorant Garamond for display headings, Outfit for body — already loaded.
- Tone: warm, gentle, reassuring. No clinical or sales language. Sentence-case body, no exclamation marks.
- Section rhythm alternates warm-white → cream → dark → warm-white → cream → sage → dark, so the page breathes the same way the therapist view does.

## Verification
- `/` with toggle on **I'm a client**: renders Hero → WhatItIs → HowItWorksClient → Privacy → FeelingsPreview → QuoteBand → FinalCtaClient → Footer in that order.
- All CTAs (hero + final) navigate to `/questionnaire`.
- No "Sign in", no "early access", no email form, no therapist-only copy anywhere on the client view.
- Toggle back to **I'm a therapist** → identical to today, no regressions.
- Mobile (393×587): each section stacks cleanly, no horizontal scroll, preview card readable.
- Desktop ≥ md: 3-step grid, dark Privacy band full-bleed, FeelingsPreview centred at max ~520px.
- Other routes unchanged.

