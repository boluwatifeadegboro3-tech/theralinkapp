## Goal

After the check in's "What might help next" screen, every path back (cancel, hardware back, completion, or finishing a Thera chat) should return the user to that same step list — until they explicitly tap "Done for today."

## How it works

1. **Mark the plan as "active"** when Step 5 renders. Save `{ checkInId, expiresAt }` to `sessionStorage` under `theralink:active_checkin_plan`. Clear it only when the user taps "Done for today."

2. **Resumable Step 5** in `src/pages/CheckInFlow.tsx`:
   - Support `/check-in?resume=<rowId>`. On mount with `resume`, fetch that `check_ins` row (reflection, `next_steps`) and jump straight to Step 5 with the saved plan — no re-doing sliders.
   - "Done for today" clears the sessionStorage key, then navigates to `/dashboard`.

3. **Return banner** — new component `ResumeCheckInBanner` mounted once in `src/App.tsx` (inside the auth shell). When `theralink:active_checkin_plan` exists AND the current route isn't `/check-in` or `/dashboard`, render a slim sticky bar at the top:
   > "Back to your check in plan →"
   
   Tapping it navigates to `/check-in?resume=<id>`. This covers every tool route (`/emergency-calm`, `/journal/new`, `/sit`, grounding, etc.) and the Thera chat — no per-page changes needed.

4. **Step navigations** in Step 5 stay as-is (`navigate(step.route)`), since the banner handles the return. Browser/hardware back from any of those tools also lands the user somewhere with the banner visible.

5. **Talk to Thera** flow: `navigate('/thera?context=checkin:<id>')` already exists. The banner appears on `/thera` too, so after the conversation the user taps it to return to their steps. SmartBack on `/thera` will likewise show the banner on whatever screen they land on.

6. **Auto-expire** the active plan after 6 hours (stored `expiresAt`) so a stale banner never lingers across days.

## Files touched

- `src/pages/CheckInFlow.tsx` — set sessionStorage when entering Step 5; support `?resume=<id>` (fetch row, hydrate plan, render Step 5); clear key on "Done for today."
- `src/components/checkin/ResumeCheckInBanner.tsx` *(new)* — sticky bar, reads sessionStorage, hides on `/check-in` and `/dashboard`, navigates to resume URL.
- `src/App.tsx` — mount `<ResumeCheckInBanner />` once inside the authenticated layout.

## Out of scope

No DB schema changes (the `next_steps` JSONB column already persists the plan). No edits to individual tool pages or to the Thera chat surface.