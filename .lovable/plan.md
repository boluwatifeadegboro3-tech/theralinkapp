
## Plan

### Feature: Bulk Assignment Creator
Allow therapists to select multiple clients and assign the same exercise to all of them at once.

### What to build

**1. Update `CreateAssignmentDialog.tsx`**
- Replace the single-client `<Select>` with a multi-client selector: a scrollable checklist of client avatars/names, each with a checkbox. Use the custom SVG indicator pattern (per memory note) to avoid `Maximum update depth` errors.
- Add a "Select all" toggle at the top.
- Show a count badge: "3 clients selected".
- The submit button text changes to "Assign to 3 clients" when multiple selected.
- The `clientId` state changes to `clientIds: string[]`.
- `onCreateAssignment` signature stays the same at the `Therapist.tsx` level but the dialog now calls it once per selected client in a loop (Promise.all).

**2. Update `handleCreateAssignment` in `Therapist.tsx`**
- Change the prop signature of `CreateAssignmentDialog.onCreateAssignment` to accept `clientIds: string[]` (array) instead of `clientId: string`.
- In `Therapist.tsx`, loop: `Promise.all(clientIds.map(id => supabase.from('therapist_assignments').insert({...})))`.
- Show a single success toast: "Assignment sent to 3 clients."

**3. Update `AssignmentsTab.tsx` header bar**
- Add a new "Assign to Multiple" button next to the existing "Create Assignment" button in the header, with a `Users` icon. This opens the same dialog but in bulk mode. (Or simply improve the existing dialog to always support multi-select — no second button needed.)

**4. i18n keys** — add to `en/therapist.json` (+ es, fr, ar mirrors):
```json
"assignments.selectClients": "Select Clients",
"assignments.clientsSelected": "{{count}} client(s) selected",
"assignments.assignToCount": "Assign to {{count}} client(s)",
"assignments.bulkAssignSuccess": "Assignment sent to {{count}} client(s)",
"assignments.bulkAssignError": "Failed to send some assignments"
```

### Verification results (from browser)
- Portal loads at `/therapist` ✓
- Clients tab: search bar present, filter chips (All / Risk / Trending up / Trending down / Stable) all visible with counts ✓
- Exercises tab: empty state renders correctly ✓
- Workspace tab: Session Notes editor loads for client "Tife" ✓
- All i18n strings rendering (no [key] fallbacks visible) ✓
- No console errors detected

**Delete note hover button** — could not verify without an existing note in the test session. The code fix (adding `group` class) is already in place from previous implementation.

### Files to change

| File | Change |
|---|---|
| `CreateAssignmentDialog.tsx` | Replace single-client Select with multi-client checkbox list; update `onCreateAssignment` prop to accept `clientIds: string[]` |
| `Therapist.tsx` | Update `handleCreateAssignment` to loop over `clientIds` via `Promise.all`; update prop type |
| `en/therapist.json` | Add 5 new `assignments.*` keys |
| `es/therapist.json` | Mirror new keys in Spanish |
| `fr/therapist.json` | Mirror new keys in French |
| `ar/therapist.json` | Mirror new keys in Arabic |

No DB migration needed — `therapist_assignments` already supports multi-row inserts.

### Multi-client selector UI design
```text
┌─────────────────────────────────────┐
│  Clients  [Select all]  3 selected  │
├─────────────────────────────────────┤
│ [✓] T  Tife                         │
│ [✓] A  Alice (Custom Label)         │
│ [ ] B  Bob                          │
│ ...scrollable...                    │
└─────────────────────────────────────┘
```
Each row uses a custom `div` with `onClick` toggling the ID in/out of `selectedClientIds: Set<string>`, and an SVG checkmark overlay — matching the specialty-selection pattern from memory to avoid React error #185.
