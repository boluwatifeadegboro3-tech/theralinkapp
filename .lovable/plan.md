
## Current State Assessment

The `therapist_assignments` table, RLS policies, and all CRUD logic already exist. Here's what's working and what's broken/missing:

**Working:**
- Therapist portal: `CreateAssignmentDialog` lets therapists create assignments for one or multiple clients
- Therapist portal: `AssignmentsTab` lists all assignments with filter/bulk-complete/delete
- Client dashboard: `TherapistAssignmentsCard` shows pending assignments and a "Complete" button
- `MyTherapist.tsx` has an "Exercises" tab listing assignments by status
- DB trigger fires on insert to notify clients

**Broken/Missing:**

1. **Client can mark complete on dashboard card BUT NOT on the MyTherapist exercises tab** — The `MyTherapist.tsx` Exercises tab is purely read-only (status badge only, no complete action)
2. **No deep-link or action**: When a client taps an assignment of type `track`, `module`, or `skill`, there's no navigation to actually do the work — they just see a title
3. **Therapist sees completions as a flat badge** — When a client completes with notes, the therapist can see status change but there's no way to read the client's completion notes in the Assignments tab
4. **`client_notes` is never displayed to the therapist** after client submits reflection

## Plan

### 1. MyTherapist Exercises Tab — Add completion action
Update `src/pages/MyTherapist.tsx` to add a "Mark Complete" button (with optional notes dialog) directly on each exercise card, identical to what `TherapistAssignmentsCard` does. This closes the gap where the full exercises list has no way to complete.

### 2. Assignment deep-links — "Start" button per type
On the exercises tab and the dashboard card, add a **"Start"** button that routes the client to the relevant content:
- `track` → `/tracks` (with the track pre-focused)
- `skill` → `/skills`
- `module` → `/tracks` (module within a track)
- `journal_prompt` → `/journal` (pre-filled prompt)
- `custom` → no link, just instructions

### 3. Therapist — View client completion notes
In `AssignmentsTab.tsx`, expand completed assignments to show `client_notes` if present (a small collapsible "View notes" inline).

### 4. Notification badge on Exercises tab
Add a count badge to the "Exercises" TabsTrigger in `MyTherapist.tsx` showing how many pending assignments there are, so clients notice them.

---

## Files to Change

```text
src/pages/MyTherapist.tsx
  - Add complete-with-notes dialog (reuse same pattern as TherapistAssignmentsCard)
  - Add "Start" deep-link button per assignment type
  - Add pending count badge on Exercises tab trigger

src/components/therapist/TherapistAssignmentsCard.tsx
  - Add "Start" action button next to "Complete" for track/skill/module types

src/components/therapist/AssignmentsTab.tsx
  - Show client_notes on completed assignments (expand inline)
```

No database changes needed — `client_notes` column already exists on the table, RLS already allows clients to update it.
