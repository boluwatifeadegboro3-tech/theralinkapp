## Three small fixes to the dashboard "Start Here" card and Evening Ritual link

### 1. Fix Evening Ritual 404
`EveningRitualStreakChip` links to `/evening-ritual`, but the route registered in `src/App.tsx` is `/ritual/evening`. Update the chip's `Link to` to `/ritual/evening` so tapping it opens the 3-step ritual instead of NotFound.

### 2. Use the Theralink logo in the "Start Here" card
In `src/components/onboarding/GettingStartedChecklist.tsx`, replace the `Sparkles` lucide icon (inside the rounded badge at the top of the card) with the `TheralinkLogo` mark already used elsewhere (`src/components/TheralinkLogo.tsx`, asset `src/assets/theralink-logo.webp`). Keep the same 40×40 rounded container and primary tint so the layout doesn't shift. Apply the same swap in the completion-state card (the `PartyPopper` stays — only the pre-completion `Sparkles` becomes the logo, since that's the one in the screenshot).

### 3. Explain "Your first Theralink journey"
Right under the title in the same card (above the progress bar), add one short clinical-tone paragraph so new users understand what the journey is. Proposed copy:

> A 5-step gentle intro that mirrors how Theralink works day-to-day: notice how you feel, meet a Companion for what you're carrying, try one body-first skill, write one honest line, and find people on a similar path. About 10 minutes total — pause anytime, pick up where you left off.

Rendered as `text-xs text-muted-foreground leading-relaxed` so it sits quietly between the "Built around …" line and the progress bar. No layout/structure changes beyond inserting this paragraph.

### Files touched
- `src/components/dashboard/EveningRitualStreakChip.tsx` — change link target
- `src/components/onboarding/GettingStartedChecklist.tsx` — swap icon for `TheralinkLogo`, add explainer paragraph

No backend, schema, or routing changes beyond the one URL fix.
