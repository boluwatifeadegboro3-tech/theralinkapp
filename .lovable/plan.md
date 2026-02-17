
## Add a Dedicated Reflections Page

### What Changes

Currently, reflections are saved as part of check-ins (`check_ins.reflection_text`) and can only be viewed by going to the Journal page and toggling "Reflections only." This isn't discoverable. This plan adds:

1. **A dedicated `/reflections` route** -- a standalone page showing all past reflections in a clean, readable format with the ability to write new ones
2. **Easy access from the Journal page header** -- a "View Reflections" link/button on the Journal page
3. **A link in the Dashboard navigation** -- adding "Reflections" to the desktop `DashboardNav` and as a quick-access link on the `ReflectionWriter` dialog after saving
4. **A link on the Profile page** under "More Features" so users can always find it

### Technical Details

#### 1. New Page: `src/pages/Reflections.tsx`

A dedicated page that:
- Fetches all check-ins that have a non-null `reflection_text`
- Displays them in a clean, card-based list sorted by date (newest first)
- Each card shows: date, mood emoji, the reflection text, and feeling tags
- Includes a search bar to filter reflections by text
- Has a "Write today's reflection" button at the top that opens the existing `ReflectionWriter` dialog
- Date range filter (last 7/30/90 days, all time)
- Empty state with a CTA to write the first reflection

#### 2. Add Route in `src/App.tsx`

Register `/reflections` pointing to the new `Reflections` page.

#### 3. Update Navigation

| File | Change |
|------|--------|
| `src/components/dashboard/DashboardNav.tsx` | Add "Reflections" link to desktop nav |
| `src/components/dashboard/ReflectionWriter.tsx` | After saving, show a "View all reflections" link |
| `src/pages/Journal.tsx` | Change "Reflections only" button to link to `/reflections` page instead of toggling a filter |
| `src/pages/Profile.tsx` | Add a "My Reflections" button under the "More Features" card |

#### 4. Update Daily Goals Route

In `src/hooks/useDailyGoals.ts`, keep the reflection goal opening the writer dialog (no change needed there).

No database changes required -- reflections are already stored in `check_ins.reflection_text`.
