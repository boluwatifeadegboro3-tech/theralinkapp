

## Goal
1. Make the hero preview cards audience-specific (organised/in-control for therapists; safe/quiet/personal for clients).
2. Remove the social-proof strip in the screenshot (avatars + "25 therapists exploring Theralink" + UK / GDPR / Free during early access).
3. Strip self-facing analytics (avg mood, avg stress) from the client card.

## Changes

### 1. Split `HeroPreviewCards` by audience
Refactor `src/components/landing/editorial/HeroPreviewCards.tsx` to accept an `audience` prop (`'therapist' | 'client'`) and render two completely different mockups. Both keep the existing `variant` prop (`floating` desktop / `stacked` mobile) and the same shell styling (rounded-[20px], cream/sage palette, soft shadow).

**Therapist preview — "organised, in control"**
- **Card A · Mini client roster** (top)
  - Eyebrow: `TODAY · 4 SESSIONS`
  - Three compact rows, each: tinted circle avatar (initials) → name + "Next: 2:00pm" sub-line → small mood dot (sage = steady, gold = mixed, rust = flagged) on the right.
  - Rows: *Amara O. · 2:00pm · sage*, *James K. · 3:30pm · gold*, *Priya S. · 5:00pm · rust*.
- **Card B · Session prep alert** (bottom, slightly overlapping/staggered like today)
  - Eyebrow: `SESSION PREP · AMARA O.`
  - Big sage number `6` + "check-ins since last session".
  - One muted line: "Reflections logged · 3 mood entries".
  - Single rust pill at the bottom: `⚠ High stress flagged Tuesday`.
  - **Removed:** the "Avg mood 3.8 · Avg stress 7.2" line.

**Client preview — "safe, personal, quiet"**
- A single, taller, soft check-in card (no second card stacked).
  - Background: warm-white with a faint sage radial wash; 1px sage-tinted border; same soft shadow.
  - Heading (Cormorant Garamond italic, ~18px, ink-light): *"How are you feeling right now?"*
  - Emoji mood row: 5 large emojis (😔 😕 😐 🙂 😊) in soft tinted tiles, the middle one highlighted as "selected" (solid sage tile, white-ish glow).
  - Three feeling tag chips beneath: `anxious`, `tired`, `hopeful` — sage-tinted pills.
  - Footer note in small, muted serif italic: *"Saved privately. Your therapist sees this before your next session."* with a tiny 🔒 glyph.
  - **No** numbers, percentages, averages, or stats anywhere.

### 2. Remove the social-proof strip
Stop rendering `EditorialSocialProofBar` on the landing page entirely (it's only used for the therapist branch today). In `src/pages/Landing.tsx`:
- Remove the `import { EditorialSocialProofBar } …` line.
- Remove `{audience === 'therapist' && <EditorialSocialProofBar />}` (line 127).

The component file stays on disk (no other imports), but is no longer mounted. This deletes the avatars row, the "25 therapists exploring Theralink" counter, and the UK / GDPR / Free-during-early-access badges — exactly what's circled in the attachment.

### 3. Wire audience through to the hero cards
- `EditorialHero.tsx` already receives `audience`. Pass it down: `<HeroPreviewCards variant="floating" audience={audience} />` and the same for the mobile `stacked` instance.
- `HeroPreviewCards` switches its inner JSX based on `audience`. No layout/positioning changes — same floating slot on desktop, same stacked slot on mobile, same fade-in animation.

### 4. i18n
Add to `src/i18n/locales/en/landing.json` (other locales fall back to English):
- `heroCards.therapist.todayEyebrow`: "Today · 4 sessions"
- `heroCards.therapist.row1Name`, `row1Time`, `row2Name`, `row2Time`, `row3Name`, `row3Time`
- `heroCards.therapist.prepEyebrow`: "Session prep · Amara O."
- `heroCards.therapist.checkinsLabel`: "check-ins since last session"
- `heroCards.therapist.reflectionsLine`: "Reflections logged · 3 mood entries"
- `heroCards.therapist.flag`: "High stress flagged Tuesday"
- `heroCards.client.heading`: "How are you feeling right now?"
- `heroCards.client.tag1`: "anxious", `tag2`: "tired", `tag3`: "hopeful"
- `heroCards.client.note`: "Saved privately. Your therapist sees this before your next session."

## Files

**Edited**
- `src/components/landing/editorial/HeroPreviewCards.tsx` — accept `audience` prop, render two distinct mockups, remove avg mood/stress numbers.
- `src/components/landing/editorial/EditorialHero.tsx` — pass `audience` to both `HeroPreviewCards` instances.
- `src/pages/Landing.tsx` — remove `EditorialSocialProofBar` import + render.
- `src/i18n/locales/en/landing.json` — new `heroCards.*` keys.

**Not touched**
- `EditorialSocialProofBar.tsx` (kept on disk, just unmounted), Footer, all editorial sections, routes, backend, other locales.

## Verification
- Therapist toggle: hero shows the roster card (3 client rows with mood dots) on top + the session-prep alert card below. No avg mood / avg stress numbers anywhere. Feels like a calm operations view.
- Client toggle: hero shows one soft check-in card with the question, emoji row (middle one selected), 3 feeling chips, and the private-save note. No numbers, no analytics, no second card.
- The avatars + "25 therapists exploring Theralink" + UK / GDPR / Free during early access strip is gone on both views.
- Mobile (393×587): the audience-specific card still appears stacked under the hero copy with no horizontal scroll.
- Toggling audience instantly swaps the card content without layout shift in the surrounding hero.
- Therapist editorial sections below the hero (Problem, How it works, Quote, Features, Testimonials, FAQ, Final CTA) still render in order. Client sections (WhatItIs → HowItWorksClient → Privacy → FeelingsPreview → Quote → FinalCtaClient) still render in order. Footer unchanged.

