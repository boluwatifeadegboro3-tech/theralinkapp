
## What's going on

**Quick check-in error (root cause found)**
The DB `check_ins.mode` constraint only accepts `'guided' | 'dump' | 'voice'`, but the Quick check-in path saves rows with `mode: 'quick'`. Every Quick save fails the CHECK constraint, which is exactly what the toast in your screenshot is showing.

**"+" capture button**
That floating "+" on the dashboard is `CaptureFab` (mounted in `src/pages/Dashboard.tsx`). You want it gone.

**Journal / Reflections entries**
`JournalEntry` and the reflection cards on `/reflections` are static cards — there's no way to tap one to read it in full or edit it.

## Plan

### 1. Fix the Quick check-in save (the toast in your screenshot)
- Migration: widen the `check_ins_mode_check` constraint to allow `'quick'` alongside `'guided' | 'dump' | 'voice'`.
- No code change needed in `CheckIn.tsx` after that — the existing Quick flow will save cleanly.

### 2. Remove the capture "+" FAB
- Delete the `<CaptureFab />` mount in `src/pages/Dashboard.tsx` and stop importing it.
- Leave the file in place for now (the Memory page still references it in a comment); we just stop rendering it.

### 3. Make written reflections openable
- New `EntryDetailDialog` component that shows the full reflection, mood/stress, feeling tags, date, and a "Share with therapist" toggle (already on the row).
- Wire it up in two places:
  - `src/components/journal/JournalEntry.tsx` → wrap card in a button, open dialog on click.
  - `src/pages/Reflections.tsx` → make each reflection card clickable to open the same dialog.
- Keyboard + a11y: `role="button"`, Enter/Space to open, focus ring using existing tokens.

### 4. Finish the soft-transition rollout (continuing from last turn)
- `App.tsx`: wrap `<Routes>` in `AnimatePresence mode="wait"` keyed by `location.pathname`, and wrap each route element in `SoftTransition` so every screen opens with the 400ms calm fade + soft scale + 8px slide.
- Moments (`Anger`, `FarAway`, `Grief`, `Ground`, `Overwhelmed`, `Spiralling`): use `SoftTransition` with `releaseOnExit` so closing lifts gently back to home.
- `EmergencyCalm` (Spiralling timer): `intent="crisis"` so it appears in 250ms instead of 400ms — still soft, never instant. Breath/candle visuals start their motion immediately on mount (no extra delay).
- Thera AI + pre-session digest: inject focus-area context line via the `useFocusAreas` hook so the greeting and digest reference the user's current focus naturally.

### 5. Back-button sweep (carryover)
- Replace remaining `navigate('/dashboard')` cancel/back handlers across moments, tools, and check-in sub-steps with `navigate(-1)` so Cancel returns to wherever you came from, never forces Dashboard.

## How to test after shipping

- **Quick check-in**: Dashboard → Check in → Quick check-in → drag slider → Save. Toast should say "Saved" (no error), and the entry appears in `/journal` and `/reflections`.
- **+ button**: Dashboard no longer shows the floating "+" in the bottom-right.
- **Open a reflection**: Open `/journal` or `/reflections`, tap any entry → dialog opens with full text + mood + tags; Escape or backdrop closes it.
- **Soft transitions**: Navigate Dashboard → Moments → any Moment. Each screen fades + softly scales in over ~400ms; closing a Moment lifts gently back. Spiralling opens faster (~250ms) but still soft.
- **Back behaviour**: Open any Moment or tool from somewhere other than Dashboard (e.g. from Journal or a notification), cancel → you return to where you came from.

## Technical notes
- Migration only touches `check_ins_mode_check`; no data backfill needed.
- `EntryDetailDialog` uses the existing `Dialog` primitive and reads from the already-fetched row — no extra query.
- All animations remain GPU-accelerated (opacity / transform only) and respect `prefers-reduced-motion`.
