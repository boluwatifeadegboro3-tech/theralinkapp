
# Today's Focus — distinct journeys, daily variants, instant launch

Two problems to solve:
1. After a week the same journey will repeat the same three steps (Check-in → Gratitude → Reflection). We need **variants within each journey** plus **more journeys** so the steps actually differ.
2. Tapping "Quick check-in" should drop the user directly into the check-in flow, not a landing/explainer screen.

## 1. Expand the journey library

Add 5 new journeys to `src/lib/dailyJourneys.ts` so the catalog covers more states and so signals map to richer step content:

| Key (new) | Title | Trigger signal | Steps (Morning · Midday · Evening) |
|---|---|---|---|
| `confidence` | Building confidence | `confident=false`, "imposter", "self-doubt" tags, or 3+ self-criticism days in last 14 | Confidence check-in → Small-win inventory (list 3 wins) → Self-belief reflection |
| `overthinking` | Quieting the overthinking | "overthinking", "ruminating", "looping", "can't stop thinking" tags | Brain dump → Thought challenge (CBT worksheet) → Evening release ritual |
| `stress_recovery` | Recovering from stress | High stress last 3 days but mood ≥ 5 (post-crisis) | Grounding → Stress trigger map → Nervous system reset (TIPP/cold reset) |
| `sleep` | Resetting your sleep | "tired", "exhausted", "insomnia", "couldn't sleep" tags or focus area `sleep` | Energy check-in → Caffeine/screen audit journal prompt → Wind-down ritual |
| `body_awareness` | Coming back into your body | "disconnected", "numb", "dissociated", or 3+ days with mood unset | Body scan → Sensory anchor (5-4-3-2-1) → Gentle stretch / movement note |

Update `pickJourney()` priority order:
```
crisis → self-criticism → overthinking → confidence → reconnection →
frustration → stress_recovery → momentum → overwhelm (steady_system) →
sleep → body_awareness → sitting_with_it → maintain
```

## 2. Daily variants inside each journey (kills the "same three names" problem)

Restructure `Journey.steps` from a fixed `[morning, midday, evening]` tuple into:
```ts
steps: {
  morning: JourneyStep[];   // 2-4 alternatives
  midday:  JourneyStep[];   // 2-4 alternatives
  evening: JourneyStep[];   // 2-4 alternatives
}
```
Each phase has multiple alternative steps with **different labels, routes, prompts, and emojis**. A seeded picker chooses one alternative per phase per day so the same journey doesn't repeat the exact same triplet.

Example for `maintain`:
- **Morning options:** Quick check-in (`/check-in`), Mood pulse + intention (`/check-in?intention=1`), Body weather report (`/check-in?mode=body`)
- **Midday options:** Gratitude (3 things) (`/journal/new?prompt=gratitude`), One small win (`/journal/new?prompt=win`), Savouring moment (`/journal/new?prompt=savor`), Strength spotting (`/journal/new?prompt=strength`)
- **Evening options:** Evening ritual (`/ritual/evening`), "What I'm taking with me" reflection (`/journal/new?prompt=takeaway`), Wins of the day (`/journal/new?prompt=wins-of-day`)

Each journey gets 2-4 alternatives per phase (so 8-64 unique daily combos per journey). When the same journey runs three days running the steps still feel different.

Variant selection: deterministic hash of `(user_id + date + journey_key + phase)` so the day is stable on refresh but rotates between days. Also track recently-used variants in `daily_plans.variant_history` (jsonb, last 7 days) to avoid repeating the same alternative two days in a row.

## 3. Instant-launch "Quick check-in" (zero-thought taps)

Currently steps navigate to e.g. `/check-in`, which may show an explainer/landing state. Make every Focus step deep-link straight into its functional state:

- Add `?autostart=1&from=focus` to every step route in the journey config.
- In `src/pages/CheckIn.tsx`, on mount with `autostart=1`: skip any "Ready?" / intro screen and jump straight to the mood slider.
- Same treatment for `/ritual/evening`, `/journal/new`, `/moments/ground`, `/tools/tipp`, `/moments/anger`, `/moments/grief` — when `autostart=1` is present, skip the intro/preamble and open the first interactive step.
- `safeRoute()` in `TodaysPlanCard.tsx` preserves the query string.
- Track `from=focus` in the page so completion can ping back to mark the step done (already wired via `autoTick`).

## 4. Theme line cleanup

Theme line now also names the *step* arc when relevant:
> "You've been on a steady run. Today is gratitude and a small win — keep the thread going."

A 1-line "today's three" preview lives under the theme so the user sees the variety immediately, e.g. `Pulse · 3 wins · Takeaway reflection`.

## Files

- `src/lib/dailyJourneys.ts` — restructure `steps` into per-phase arrays, add 5 journeys, add `pickVariant(stepsForPhase, seed, history)`.
- `src/hooks/useDailyPlan.ts` — call `pickVariant` per phase, write `variant_history` back to row, include selected variants in the persisted `steps` jsonb.
- `supabase/functions/generate-daily-plan/index.ts` — mirror the variant picker, persist `variant_history`.
- `src/components/dashboard/TodaysPlanCard.tsx` — render a small "today's three" preview line under the theme.
- `src/pages/CheckIn.tsx`, `src/pages/EveningRitual.tsx`, `src/pages/JournalNewEntry.tsx`, `src/pages/moments/Ground.tsx`, `src/pages/moments/Anger.tsx`, `src/pages/moments/Grief.tsx`, `src/pages/tools/TIPP.tsx` — honour `?autostart=1` to skip intro screens.
- Migration: add `variant_history jsonb default '{}'::jsonb` to `daily_plans`.

## Out of scope

- New tools/routes — variants reuse existing pages with query params.
- Changing the support / reflective-close states.
- Removing or reshaping the phase rail UI.

## Acceptance

- 13 journeys total; each has ≥ 2 alternatives per phase.
- Running `maintain` 3 days in a row produces 3 visibly different daily plans (different labels, different journal prompts).
- Tapping any focus step lands the user *inside* the activity (slider visible, prompt focused, breathing animation running) with no intro screen.
- Same variant never appears two days in a row for the same user.
- Card shows a one-line "today's three" preview under the theme line.
