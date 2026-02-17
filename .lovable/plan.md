

## Fix Skills Navigation and Build Reflection Writing Feature

### Issue 1: "Practice a skill" links to `/skills` (404)

The skill library is registered at `/skill-library` in the router, but the daily goal links to `/skills`. Simple fix: update the route in `useDailyGoals.ts`.

### Issue 2: "Write a reflection" doesn't work properly

Currently, the "journaled" goal is marked complete if today's check-in has a `reflection_text`. But:
- Users who already checked in (without a reflection) see it as incomplete but clicking it takes them to `/check-in` which says "already checked in today"
- There's no standalone way to write a reflection outside of the check-in flow
- Written reflections aren't easily viewable

### Solution

**1. Fix the skills route** -- change `/skills` to `/skill-library` in `useDailyGoals.ts`.

**2. Create a standalone Reflection Writer** -- a new component that lets users write/edit today's reflection independently from the check-in flow:

- New `ReflectionWriter.tsx` component (a card/dialog) that:
  - Shows a text area for writing today's reflection
  - If a check-in exists today, updates its `reflection_text`
  - If no check-in exists, navigates to check-in first
  - Saves on submit and invalidates the daily-goals query so it shows as completed

- New `ReflectionHistory.tsx` component that displays past reflections in a scrollable list, accessible from the journal page or a dedicated section

**3. Update the "Write a reflection" goal flow:**
- When a user clicks this goal, instead of going to `/check-in?focus=reflection`, open the reflection writer directly on the dashboard (or navigate to a `/reflections` page)
- If today's check-in exists, allow writing/editing the reflection inline
- If no check-in exists, prompt them to check in first

### Technical Details

| File | Change |
|------|--------|
| `src/hooks/useDailyGoals.ts` | Fix skill route from `/skills` to `/skill-library` |
| `src/components/dashboard/ReflectionWriter.tsx` | **New** -- standalone card to write/edit today's reflection, updates `check_ins.reflection_text` |
| `src/components/dashboard/DailyWellnessGoals.tsx` | Change reflection goal to open the ReflectionWriter dialog instead of navigating away |
| `src/components/dashboard/index.ts` | Export new component |
| `src/pages/Journal.tsx` | Add a "Reflections" tab/section showing past reflections with dates |

The reflection data continues to be stored in `check_ins.reflection_text` -- no new tables needed. The ReflectionWriter simply updates today's check-in row.

No database changes required.

