# Plan — Ship the remaining intelligence layer

Six follow-ups from the previous audit. All client-side except one tiny query.

## 1. Cold exposure tile

New tool screen `src/components/tools/physiological/ColdReset.tsx` and a route entry `/tools/cold-reset`. One screen, three concrete options ("Cold water on face for 30s", "Hold an ice cube", "Cold shower — 1 minute"), a 30-second timer, and a "done" button that logs to `user_tool_entries`. Add the tile under the Physiological category in `/tools` (TherapeuticTools page) and into `BetweenSessionGrid`.

## 2. TIPP guided flow

New `src/pages/tools/TIPP.tsx` at `/tools/tipp`. Four sequential steps (Temperature → Intense movement 60s → Paced breathing 4-7-8 ×3 → PMR shoulders+jaw+hands). Skippable, no scoring, logs completion to `user_tool_entries`. Re-point the "I'm angry" Moment from `/emergency-calm?start=breathing` to `/tools/tipp`.

## 3. Promote "I just need somewhere to be" on the dashboard

`/sit` route already exists. Add a single quiet card above `MomentsGrid` in `Dashboard.tsx`: small italic line "I just need somewhere to be" → navigates to `/sit`. No icon clutter, no eyebrow. Below the Moments grid stays untouched.

## 4. Resume-in-place for Journal drafts

Generic `useDraftAutosave(key, value, setValue)` hook in `src/hooks/useDraftAutosave.ts`. Writes to `localStorage` every 800ms (debounced) under `theralink_draft_{key}_{userId}`. On mount, if a draft exists, restores it and shows a small inline strip "Picked up where you left off · Discard". Wire into `JournalNewEntry` and `Reflections` text inputs only — keep scope tight.

## 5. Soft "mention in next session?" nudge

New `useSpiralWeekCount` hook that counts `user_tool_entries` rows where `tool_id` matches the spiralling moment (or `entry_type = 'spiral'`) in the last 7 days. If count ≥ 3 and not dismissed this week (localStorage key `theralink_spiral_nudge_week_{isoWeek}`), render a one-line inline card on Dashboard above `NextSessionCard`: "You've reached for grounding a few times this week. Worth mentioning next session?" with a soft dismiss × and an optional "Save to session prep" button that inserts a row into the existing `session_prep_notes` table (or whichever table the pre-session digest reads from — verify during implementation; if no such table exists, the button only sets the localStorage flag).

## 6. One-primary-action pass on Moment landing pages

The six `src/pages/moments/*.tsx` pages currently show multiple equally-weighted tool cards. Restructure each to: one bold primary CTA at the top (the tool already deep-linked from the Moment tile), then two muted "Try something else" links below. No visual changes outside these six files. Keeps user control while making the recommended path obvious.

## QA

- `/tools/cold-reset` reachable from Tools hub; timer counts down; entry logs.
- `/tools/tipp` runs through 4 steps; "I'm angry" tile lands here.
- Dashboard shows "somewhere to be" card above Moments.
- Start a journal entry, refresh the page → draft restored with inline strip; discard wipes it.
- Open the spiralling Moment 3+ times in a week (or insert test rows) → nudge appears once, dismissible for the week.
- Each Moment page now has one bold CTA + two muted alternates.

## Technical notes

- Files: `src/pages/tools/ColdReset.tsx`, `src/pages/tools/TIPP.tsx`, `src/App.tsx` (2 routes), `src/pages/TherapeuticTools.tsx` (2 tiles), `src/components/dashboard/MomentsGrid.tsx` (anger reroute), `src/pages/Dashboard.tsx` (sit card + nudge), `src/components/dashboard/SpiralMentionNudge.tsx`, `src/hooks/useDraftAutosave.ts`, `src/hooks/useSpiralWeekCount.ts`, `src/pages/Journal*.tsx`, `src/pages/Reflections.tsx`, six `src/pages/moments/*.tsx`.
- No DB migration required (reuses `user_tool_entries`; session-prep insert is best-effort and gated on table existence).
- No backend, billing, auth, or i18n changes.
