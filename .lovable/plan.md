# Today's Focus — Smart 3-Step Arc

Today's Focus stops being a 4-item to-do list and becomes a guided companion: a Morning → Midday → Evening arc of 3 steps that adapts to mood, focus areas, recent activity, and time of day. When the user is clearly struggling, the arc steps aside for a **Right Now Support** card. When the arc is complete, a quiet **reflective close** invites one sentence — never required.

## What the card becomes

**State 1 — Right Now Support (override)**
Replaces the arc whenever any of these is true:
- Latest check-in (today): mood ≤ 3 OR stress ≥ 8
- A spiral session opened in the last 24h with no resolution logged
- A saved support path exists and was not completed today

Shows: a single warm line ("It sounds heavy right now."), one primary action (resume saved path → spiral support → Emergency Calm, in that priority), and a small text link "I'm okay, show today's plan" to fall back to the arc.

**State 2 — Smart 3-step arc (default)**
Three slots, one per phase of the day. The next-up slot is highlighted; later slots appear faded with a lock-style chevron but are tappable.

```text
Morning   ●━━━━━━━━━━━━○━━━━━━━━━━━○   Evening
          Check in     Skill         Wind down
          (done)       (next)        (later)
```

- **Morning (00:00–11:59):** Check-in OR grounding skill if last mood was low.
- **Midday (12:00–17:59):** Skill / journal / companion read tuned to focus areas and recent feeling tags.
- **Evening (18:00–23:59):** Evening ritual OR a gentle reflection prompt.

Phase steps auto-unlock by time but never block earlier ones from being completed late. A slot already done stays checked even if the user revisits later.

**State 3 — Reflective close (all 3 done)**
Replaces the arc with:
- One line: rotating between "What feels different now?", "What helped most today?", "What are you taking with you?"
- A one-line input (max 200 chars) + "Skip" button. Stored on `daily_plans.reflection_text`.
- After answer or skip: one optional "If you'd like, you could…" card pointing to a journal prompt, grounding skill, companion, or saved path — chosen by the same signal logic. Clearly optional, no count, no streak.

## Personalization logic (weighted)

For each phase slot, score the candidate actions and pick the highest. Signals in priority order:

1. **Emotional state (primary)** — last check-in within 12h. Low mood / high stress → grounding or reset skills heavily upweighted; companion / journal downweighted.
2. **Spiral history + saved support path** — recent spiral or unfinished saved path strongly upweights the matching action; if severe, triggers the Right Now Support override instead.
3. **Focus areas + recent feeling tags** — top tag in the last 7 days maps to a content family (e.g. overwhelm → grounding, sleep → evening ritual, grief → companion read).
4. **Time of day** — modifier, not driver. Shifts the phase but can be overridden by stronger signals (e.g. spiral at 9am still triggers support, not a morning check-in).

Conflict rule: emotional need always wins over the scheduled phase content. The arc visualisation still shows 3 phases, but the *content* of the current phase swaps.

## Files to change

**Frontend**
- `src/components/dashboard/TodaysPlanCard.tsx` — full rewrite as three-state component (override / arc / close). Keep the cream card shell, Forest Green tokens, and refresh button. Render a horizontal phase rail instead of a checklist.
- `src/hooks/useDailyPlan.ts` — extend with: `mode: 'support' | 'arc' | 'close'`, `currentPhase`, `reflectionText`, `saveReflection(text)`, and a `decideMode()` helper that reads dashboard signals (mood, stress, spiral_sessions, saved path) and returns the mode.
- `src/hooks/useTodaysFocus.ts` — deprecate the rotating one-liner copy and re-export `mode` + `currentPhase` from `useDailyPlan` so anything still consuming it stays consistent.

**Backend**
- `supabase/functions/generate-daily-plan/index.ts` — change the system prompt to return exactly **3 steps tagged `phase: 'morning' | 'midday' | 'evening'`**, and to weight choices by mood/stress/tags as described. Add a small server-side guard that, if mood ≤ 3 or stress ≥ 8 in today's last check-in, the morning step MUST be grounding/reset.
- Migration: add `phase text` to the step JSON shape (no schema change — `steps` is jsonb), and add columns `reflection_text text` and `reflection_at timestamptz` to `public.daily_plans`. Include matching GRANTs (already covered by existing table grants — re-check).

**Signals reused (no new fetches)**
- `useDashboardData` already returns recent check-ins, mood trend, and risk flags.
- Saved support path is read from existing storage used by `SavedPathCard`.
- Spiral history from `spiral_sessions` (last 24h).

## Out of scope

- Re-introducing streaks, celebrations, or counters
- Changing the dashboard layout, header, or other cards
- New routes — the arc and close reuse existing destinations
- Companion or AI Chat content changes
- Push notifications tied to phases (could be a follow-up)

## Acceptance check

- Low-mood check-in today → opening dashboard shows Right Now Support, not the arc.
- Normal day → three phase pills, the current phase highlighted with a one-line "why", later phases tappable but muted.
- Completing all three → reflective close with one rotating question, single-line input, skip option, then one optional follow-up.
- Refresh button still works and still capped at 3/day.
