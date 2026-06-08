## Dashboard cleanup + broken links

Three small fixes, all UI-only.

### 1. `TodaysPlanCard` — collapsed by default
On the dashboard the "Today's Plan" card currently renders expanded. Change its initial state to collapsed so the dashboard opens lighter; user can tap the chevron to expand.

### 2. "Your focus" → 404
`FocusAreasMiniCard` links arrow + empty state to `/focus-areas`, but the real route is `/profile/focus-areas`. Update both `Link to=` targets to `/profile/focus-areas`.

### 3. Between-session support — always fully shown
In `Dashboard.tsx`, remove the `BetweenSessionSection` wrapper with the All/Show less toggle and just render `<BetweenSessionGrid />` (all 11 tiles, with its built-in header). The `SectionHeader` toggle stays available for "Right now" only.

### 4. Journal header icons (circled in screenshot)
In `src/pages/Journal.tsx` the two top-right icons don't do anything useful:
- "List view" button has no `onClick`.
- "Calendar view" navigates to `/journal?view=calendar`, but nothing reads that param — dead link.

Since a calendar view doesn't exist and the page is already the list view, **remove both icon buttons** from the Journal header. Cleaner header, no dead controls.

### Out of scope
- No backend, no routing config changes beyond the string fix above.
- No changes to therapist dashboard, modals, or other pages.
- Security findings shown in the side panel are not touched (separate request).

### Files
- `src/components/dashboard/TodaysPlanCard.tsx` — default collapsed
- `src/components/dashboard/FocusAreasMiniCard.tsx` — fix link path
- `src/pages/Dashboard.tsx` — drop `BetweenSessionSection` toggle wrapper
- `src/pages/Journal.tsx` — remove the two header icon buttons (and unused imports)
