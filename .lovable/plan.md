# Personalized "What to do next" after check in

Make every check in end with concrete, tailored next steps — and have Today's Focus reflect that same check in on the dashboard.

## 1. Completion screen — immediate next steps

After saving, the existing check in completion view shows 2-3 personalized action cards instead of a generic confirmation.

Selection (hybrid):
- **Rules pick the category instantly** from the check in signals: mood score, stress score, body zones, themes, mood chips, opening text tone (already extracted by `analyzeCheckInText` in `CheckInFlow.tsx`), and life context.
- **AI personalizes the wording** of each card using the user's own words, so it feels like a response, not a template.

Routing rules (deterministic baseline):
- High stress (≥7) or body tension (chest/shoulders/jaw) → Right now: 2-minute breathing (`/emergency-calm?start=breathing`).
- Low mood (≤4) + sad/heavy tone → Grounding moment (`/moments/ground`) + journal prompt seeded from their text.
- Spiralling / overthinking themes → `/moments/spiralling` or thought challenge tool.
- Anger / frustration → `/moments/anger` + cold reset.
- Grief / loss keywords or `loss_and_change` group → `/moments/grief`.
- Numb / disconnected → `/moments/faraway`.
- Calm/positive (mood ≥7, stress ≤4) → Capture the moment (journal "win") + optional skill practice.
- Long open answer → "Talk it through with Thera" with check in pre-loaded (existing `context=checkin:[id]` flow).
- Fallback when signals are thin → orientation pool (existing).

Card shape: small eyebrow ("Right now" / "Today" / "When you're ready"), one-line personalized sentence (AI), primary CTA button routing to the tool.

Always include a "Talk to Thera about this" secondary action that carries the check in context (already wired).

## 2. Today's Focus — adapts to the latest check in

On the dashboard, when a check in exists for today, Today's Focus is derived from that check in instead of generic time-of-day content:
- Same rule layer chooses the theme.
- AI writes the opening line + 3 directive steps anchored to the check in's mood, stress, zones, themes, and user text (re-using existing `generate-todays-focus` 3-part plan structure).
- The card surfaces an eyebrow like "Based on your check in today" so the user understands the link.
- Steps route to the same tools chosen on the completion screen for continuity.
- Re-runs if the user does another check in later in the day (so it reflects the most recent state).

## 3. Persistence & continuity

- Save the chosen next-step plan with the check in (new column on `check_ins`: `next_steps jsonb`) so the dashboard, history, and Thera handoff all see the same plan.
- History detail view shows the plan that was offered alongside the entry.
- Thera chat already receives check in context; also pass the plan so Thera can reference "the breathing step we suggested" naturally.

## Technical notes

- New module `src/lib/checkin/nextSteps.ts`: pure rules → `{ theme, candidates: Step[] }` from a `CheckInAnalysis` + scores + life context.
- Edge function `personalize-checkin-next-steps`: takes the candidate steps + the user's check in text/scores, returns AI-personalized copy (Lovable AI Gateway, Gemini Flash, strict JSON via `Output.object`, ~250 tokens, 6s watchdog with rule-only fallback).
- `CheckInFlow.tsx`: after `saveCheckIn`, call rules synchronously, render skeleton cards, then swap in AI copy when it arrives; persist `next_steps` to the row.
- `useDailyFocus.ts` / `useTodaysDailyFocus.ts`: when a check in exists for today, prefer its `next_steps` over the generic daily focus generation; otherwise keep current behavior.
- `YourPathTodayCard.tsx` / `TodayFocusCard.tsx`: render "Based on your check in today" eyebrow when sourced from a check in.
- `EntryDetailDialog.tsx` / `CheckinCard.tsx`: render the saved plan in history.
- Migration: add `next_steps jsonb` to `check_ins` (nullable, no constraint).
- No changes to body-map hit zones, voice recording, or the existing Thera handoff — those stay as-is.

## Out of scope

- Changing the check in questions themselves.
- Redesigning the dashboard layout.
- Therapist-side surfaces.
