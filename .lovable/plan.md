# Plan

## 1. Remove "Your week between sessions" modal
- `WelcomeBackModal` (the cream card titled "YOUR WEEK BETWEEN SESSIONS" with Check-ins / Avg mood / Skills + "Open my reflections") is rendered on Dashboard. Remove its render from `src/pages/Dashboard.tsx` and stop importing it. Delete the file `src/components/dashboard/WelcomeBackModal.tsx` and its export from `src/components/dashboard/index.ts`.
- Also remove `WeeklyRecapCard` from the dashboard — it's a near-duplicate ("week recap" surface) and lives both inline (mobile) and in the sidebar (desktop). The standalone `/progress` page already owns weekly recap, so we don't keep two entrypoints.

## 2. De-duplicate Check-in from the bottom nav
- The dashboard already exposes check-in via `MoodQuickCard` ("Add a reflection") and `TodaysPlanCard`. Remove the `Check-in` tab from `src/components/MobileBottomNav.tsx` so the bar becomes: Home · Progress · (role tab) · Get help · Profile. No other surface loses access to check-in.

## 3. Rebuild Check-ins & Journal to match the PDF
The PDF shows two panels with the same warm cream aesthetic:
- **Check-ins panel**: header "Check-ins" + "See all", a vertical list of rounded white cards. Each row = mood bubble (emoji on `#f4f1ea`), label + "time · moodLabel", chevron. Tap expands inline to show the italic Cormorant note. No modal.
- **Journal panel**: header "Journal" + entry count, search field, filter chips (All / Good / Hard), entries grouped by day ("Today", "Yesterday", "Sat 31 May") with mood emoji, mood/stress numbers, time, preview text. Tap opens detail.

Implementation:
- Rewrite `src/pages/Journal.tsx` to a two-section layout that mirrors the PDF: top "Check-ins" expand-in-place list, below it the grouped "Journal" list with search + Good/Okay/Hard chips and a date-range pill. Reuses existing `check_ins` data (no schema change). Removes the current single-list + modal-only flow.
- Add a clear entry point on the dashboard: a small "Check-ins & Journal" link on `RecentCheckinsMiniCard` footer that routes to `/journal`, so it's "easily locatable" without duplicating the feature.
- Keep `/check-in` as the write flow (one place to log). Journal page is read/browse only.

## 4. Delete buttons wherever needed
Audit and add a working delete action in these places:
- **Check-in / Journal entries** (`/journal`): each expanded row gets a trash icon → confirm → `delete from check_ins where id = ... and user_id = auth.uid()` then refetch. RLS already restricts to owner.
- **Journal grouped entries**: same delete on the detail panel `EntryDetailDialog`.
- **Therapist → client**: `ClientCard` already has "Remove client" in its menu; verify it's visible on both active and pending rows and surface it as a clearly-labeled trash action in the client header on the therapist client detail view (`TherapistWorkspace`) so it's not buried in a menu.
- **Tool entries** (`/profile` → recent activity / `user_tool_entries`): add per-item delete on the activity list.
- **Reflections / notes created by the user** elsewhere (memory entries, evening ritual entries): add inline delete with confirm.
No deletes added to clinician-authored artifacts (SOAP notes by therapist, risk flags) — those stay therapist-controlled.

## 5. No new duplicates
After the above, the only surfaces for each feature will be:
- Check-in writing: `/check-in` (+ inline mood card on dashboard).
- Browsing past entries: `/journal`.
- Weekly recap: `/progress`.
- Crisis: `EmergencyRegulationButton` on dashboard + `/get-help`.

## Technical notes
- Files edited: `src/pages/Dashboard.tsx`, `src/components/dashboard/index.ts`, `src/components/MobileBottomNav.tsx`, `src/pages/Journal.tsx`, `src/components/journal/JournalEntry.tsx`, `src/components/journal/EntryDetailDialog.tsx`, `src/components/dashboard/RecentCheckinsMiniCard.tsx`, `src/components/therapist/ClientCard.tsx` (verify), `src/components/therapist/TherapistWorkspace.tsx` (surface remove action).
- Files deleted: `src/components/dashboard/WelcomeBackModal.tsx`.
- No DB migrations needed; deletes use existing RLS-protected tables (`check_ins`, `user_tool_entries`, `therapist_clients`).
- No business-logic changes to therapist removal flow — reuses the existing handler in `ClientCard`.
