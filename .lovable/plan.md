## What you're seeing

Today's plan is showing **Quick check-in → Gratitude/win → Evening reflection** — exactly the same three-step shape the user is complaining about. There are two root causes, and both need fixing.

### Root cause 1 — the `maintain` journey is itself repetitive

`maintain` is the default journey when no strong signal fires (low mood, spiral, tags, etc.). Its current variants are:

```text
morning : quick_pulse | intention | body_weather       → all are check-ins
midday  : gratitude | one_win | savor | strength_spot  → all are journal entries
evening : evening_ritual | takeaway | wins_of_day      → ritual + two journals
```

So even when the variant rotates day to day, the *kind* of activity (check-in → journal → reflection) stays the same. Users read that as "the same three things with different words" — exactly the original complaint.

### Root cause 2 — today's plan was generated before the rotation logic landed and never refreshes

`useDailyPlan` loads today's row if it exists, and the live re-derive only swaps the journey if the *key* changes. For a steady user the key stays `maintain`, so the row keeps the original three steps forever. Plans created before today's `variant_id` / `variant_history` columns existed have no rotation seed and will never refresh.

## The fix

### 1. Diversify the `maintain` journey

Rewrite the variant pool so the three daily steps span genuinely different *kinds* of activity, not just different wording. New pools (≥4 variants per phase, mixed kinds):

```text
morning  (check-in / body / skill / tool)
  - quick_pulse        check-in  (Quick check-in, 2 min)
  - body_weather       check-in  (Body weather report)
  - intention          check-in  (Mood pulse + one-word intention)
  - morning_breath     tool      (60-second box breath)
  - light_walk         skill     (Ten minutes of outdoor light)
  - gentle_stretch     skill     (2-minute body unlock)

midday   (journal / skill / tool / companion)
  - gratitude          journal   (Three small things)
  - one_win            journal   (One small win)
  - savor              journal   (Savouring a tiny moment)
  - micro_walk         skill     (5-minute walk + notice)
  - song_lift          tool      (One song that lifts you)
  - thera_check        companion (2-minute chat with Thera)
  - photo_capture      journal   (Snap one small good thing)

evening  (ritual / journal / skill / tool)
  - evening_ritual     ritual    (Wind-down ritual)
  - takeaway           journal   (What I'm taking with me)
  - wins_of_day        journal   (Two or three wins)
  - body_scan          skill     (Slow body scan)
  - shutdown_breath    tool      (4-7-8 wind-down breath)
  - tomorrow_one       journal   (One thing for tomorrow)
```

### 2. Enforce kind-diversity inside a single day

Update `buildJourneySteps` so the three phases are picked sequentially with a "no repeat of a `kind` already picked today" constraint, falling back to the seeded pick only if every fresh variant shares a kind with an earlier phase. Result: morning, midday and evening are guaranteed to differ in *what they ask the user to do*, not just in wording.

### 3. Force-refresh stale plans

In `useDailyPlan`'s initial load, after fetching today's row, treat the plan as stale and regenerate it (call `generate()`) if **any** of these hold:

- `steps` is missing or has fewer than 3 entries
- any step is missing `variant_id`
- `variant_history` column is `null` / undefined
- all three step `kind`s are identical (legacy plans)

`generate()` already deletes-then-inserts today's row, and the edge function uses the same `dailyJourneys` library, so this is enough to roll every existing user onto the new pool the next time the dashboard mounts.

### 4. Light copy polish on the preview line

The "today's three" preview line under the theme will now naturally surface varied wording (e.g. *Quick check-in · 5-minute walk · Wind-down breath*) because the variants themselves differ. No component change required beyond what's already shipped.

## Files to change

- `src/lib/dailyJourneys.ts` — expand `maintain` variants (and lightly broaden midday/evening pools elsewhere where they currently lean only on journaling); update `buildJourneySteps` to enforce kind-diversity across phases.
- `src/hooks/useDailyPlan.ts` — add the stale-plan check in the initial load and call `generate()` when triggered.
- No edge-function change needed: `generate-daily-plan` already imports the same library, so it picks up the new variants automatically.
- No DB migration needed: `variant_history` and `variant_id` columns already exist.

## Out of scope

- No change to journey *selection* logic (`pickJourney`), the UI card, or routing.
- No change to other journeys' core therapeutic intent — only the `maintain` pool grows and kind-diversity is enforced uniformly.
