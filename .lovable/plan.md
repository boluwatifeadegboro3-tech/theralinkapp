## 1. Fix journal save error

The journal insert sets `mood_int: null`, but `check_ins.mood_int` has a NOT NULL constraint, which throws "null value in column mood_int violates not-null constraint."

**Migration:** Drop the NOT NULL constraints on `check_ins.mood_int` and `check_ins.stress_int` so journal entries (which don't have a mood/stress score) can save. Existing mood check-ins continue to write real values.

## 2. Remove the 4000-character journal limit

In `src/pages/JournalNewEntry.tsx`:
- Remove `MAX_LEN` slicing on the textarea `onChange` and on save.
- Remove the `56/4000` character counter under the textarea.
- Drop `maxLength` capping on the title input is kept at 60 (titles still need to fit the UI), or also removed if you'd like — default plan is to keep 60 on title only since it's used in lists.

## 3. Redesign "Today's Focus" into a therapist-style daily intervention

Replace the current 3-step daily plan card ("Quick check-in · A gratitude or a win · Evening reflection") with a single, focused intervention card.

### New behavior

- One focus per day, drawn from a curated library of ~80+ therapist-style prompts across 10 categories:
  Emotional Awareness, Anxiety Management, Overthinking Reduction, Self-Esteem, Boundaries, Mindfulness, Stress Management, Gratitude, Resilience, Self-Compassion.
- Each focus has: title (e.g. "Challenge One Assumption"), a short reflective question/instruction (e.g. "What's one thing you're treating as a fact today that might just be a fear?"), the category, and a relevant CTA route (Journal / Check-in / Emergency Calm / Skill Library).
- Personalized by recent context — pulls from existing `useDashboardData` signals already used by `useTodaysFocus`:
  - Risk flag / spiraling → Self-Compassion or Stress Management category.
  - Recent low mood (≤4) → Self-Compassion / Resilience.
  - High stress (≥7) or anxious/overwhelm tags → Anxiety Management / Mindfulness.
  - Rumination/racing-thought tags → Overthinking Reduction.
  - Steady streak / no signals → rotate across Mindfulness, Gratitude, Self-Esteem, Boundaries, Resilience.
- Daily rotation: a deterministic seed of `userId + YYYY-MM-DD` picks from the eligible category pool, so the same user sees one focus all day but a different one tomorrow. Also avoids the last ~7 focus IDs (stored in `localStorage`) to prevent any repeats within a week.
- CTA: "Reflect on this" → opens `/journal/new` with the focus question prefilled (via query param) so the user can journal directly into the prompt. Secondary subtle "New focus" refresh is intentionally NOT exposed (keeps it daily).

### Files

- New: `src/lib/todaysFocusLibrary.ts` — focus catalogue (id, title, prompt, category, ctaLabel, ctaRoute).
- New: `src/hooks/useDailyFocus.ts` — picks today's focus from context + history, returns `{ focus, loading }`.
- New: `src/components/dashboard/DailyFocusCard.tsx` — clinical-minimal card matching existing CREAM/FOREST tokens used in `TodaysPlanCard`.
- Edit: `src/pages/Dashboard.tsx` — swap `TodaysPlanCard` render for `DailyFocusCard` for the non-first-day path (line 162). `TodaysPlanCard` and its supporting `useDailyPlan` / `dailyJourneys` files are left in place but no longer mounted on the dashboard.
- Edit: `src/pages/JournalNewEntry.tsx` — read `?prompt=` query param to prefill title or body with the focus question.

### Memory

Update `mem://features/personalized-prompts-and-motivation` to reflect the new single-focus model and category-based rotation; remove the old "Quick check-in / gratitude / evening reflection" three-step description.

## Out of scope

- No AI generation for now — the catalogue is curated and deterministic, so it works offline and stays clinically reviewed. (Can layer Lovable AI on later if you want infinite variations.)
- `TodaysPlanCard` code stays in repo (no deletion) in case you want it back for a journey/track view.
