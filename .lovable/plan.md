
# Today's Focus — Different journeys for different states

The current card recycles the same three activities (grounding, journal, ritual) with academic relabels. We'll replace that with **need-based focus journeys** — the focus theme and the 3 steps both change based on the user's emotional state. Remove the refresh button entirely. Strip the clinical voice. Add time estimates. Personalise the "why".

## What changes

### 1. Remove refresh
Delete the refresh button and all refresh-count UI. The plan is decided once a day from user signals; if the user's state changes meaningfully (new check-in with a different emotional bucket), the hook re-derives the journey automatically — no manual button.

### 2. Need-based journeys (not relabeled tools)
Pick ONE journey per day from the user's strongest current signal. Each journey has its own theme line, its own 3 steps, its own routes. Same activity (e.g. grounding) only appears when the *need* calls for it.

Initial journey set:

| Trigger signal | Focus theme | Morning · Midday · Evening |
|---|---|---|
| Mood ≤ 3 OR stress ≥ 8 OR recent spiral | **Slow the spiral** | Emergency check-in → Grounding skill → Name the biggest stressor |
| Tags include "self-critical", "worthless", "ashamed", or low mood + journaling history | **Challenge self-criticism** | Capture the thought → Evidence for/against → Self-compassion reflection |
| Tags include "lonely", "isolated", "disconnected" | **Reconnection** | Check-in → Reflect on connection needs → Plan one small social action |
| Tags include "angry", "frustrated", "resentful" | **Processing frustration** | Emotional check-in → Vent safely (journal) → Reframe or release |
| Tags include "stuck", "unmotivated", "blocked" OR focus area "motivation" | **Regaining momentum** | What's blocking you? → Identify one next step → Celebrate movement |
| Tags include "anxious", "overwhelmed", "racing" | **Steady the system** | Ground yourself → Slow breathing → Wind-down ritual |
| Tags include "sad", "grief", "heavy" | **Sitting with it gently** | Check-in → Gentle journal prompt → Companion read |
| Default / stable | **Maintain steadiness** | Check-in → Gratitude or win → Evening reflection |

Theme lines are warm and plain, not clinical. Examples:
- "Today's focus: slowing the spiral — one small thing at a time."
- "You mentioned feeling overwhelmed recently, so today's about steadying the system."
- "Based on your recent check-ins, today's focus is reconnection."
- "A quiet, steady day — let's keep the thread going."

### 3. Warm step labels with emoji + time
Each step renders as:
```
🌿 Ground Yourself · 2 min
📝 What's On Your Mind? · 3 min
🌙 Wind Down & Reflect · 2 min
```
Time is per-step (declared in the journey config). Emoji is per-step. The "why" line under the active step is one warm sentence tied to *this* journey, not a clinical generalisation.

### 4. Personalised "why"
The theme line names the signal in plain English when one is present:
- "You mentioned feeling overwhelmed recently…"
- "Your last few check-ins have been heavy…"
- "You've been on a steady streak — today's about keeping that going."
Fall back to a generic warm line only when there's no signal.

### 5. Right Now Support (kept)
The existing override for crisis-level signals (mood ≤ 3 / stress ≥ 8 / unresolved spiral / unfinished saved path) stays. Same UI as today.

### 6. Reflective close (kept)
End-of-day reflective close stays as-is.

## Implementation

**Files to change**

- `src/components/dashboard/TodaysPlanCard.tsx`
  - Remove refresh button + handler.
  - Render step rows as `{emoji} {label} · {time}` instead of `{phase} · {title}`.
  - Show the journey's warm theme line (replaces the italic clinical line).
  - Keep the morning/midday/evening pill rail and progress bar.

- `src/hooks/useDailyPlan.ts`
  - Add `pickJourney(signals)` that maps mood/stress/tags/spiral/focus areas → one of the journey keys above.
  - When today's stored plan's `journey_key` no longer matches the current strongest signal AND no step is done yet, re-derive locally (no edge-function call) so a fresh low-mood check-in updates the focus immediately.
  - Remove `refresh()` and `refresh_count` consumers.

- `supabase/functions/generate-daily-plan/index.ts`
  - Replace AI free-generation with a deterministic journey picker on the server using the same mapping, then save `theme_line`, `journey_key`, and the 3 steps (each with `emoji`, `label`, `minutes`, `why`, `route`, `kind`, `phase`).
  - Keep the LOW_MOOD/HIGH_STRESS guard but it now selects the "Slow the spiral" journey, not just a grounding morning step.
  - Drop the refresh path entirely (return 200 with the current plan on any POST).

- `src/hooks/useTodaysFocus.ts`
  - Drop the rotating clinical one-liner; re-export `themeLine` from `useDailyPlan`.

**Journey config (new file)**
- `src/lib/dailyJourneys.ts` — single source of truth used by both the hook (client re-derive) and the edge function (via copy or inline duplicate — keep shapes identical). Each journey: `{ key, themeTemplates: string[], steps: [{ phase, emoji, label, minutes, why, route, kind }] x3 }`.

**No DB migration needed.** `steps` is jsonb; new fields (`emoji`, `label`, `minutes`, `journey_key`) ride inside it / inside `theme_line`. `reflection_text`/`reflection_at` columns from the previous pass stay.

## Out of scope
- New routes or new tools (we reuse existing `/check-in`, `/moments/*`, `/journal*`, `/ritual/evening`, `/emergency-calm`, `/tools/*`).
- Streaks, celebrations, gamification.
- Changes to other dashboard cards.
- New AI calls — journey selection becomes deterministic; we save AI credits and make the result predictable.

## Acceptance
- No refresh button anywhere on the card.
- Low-mood check-in → "Slow the spiral" theme + matching 3 steps (not "Sensory Orientation").
- "Lonely" tag in last 7 days → "Reconnection" theme + social-action evening step.
- Stable user → "Maintain steadiness" with gratitude midday.
- Every step shows an emoji and a `· N min` time estimate.
- Theme line reads in plain warm English, names the signal when present.
