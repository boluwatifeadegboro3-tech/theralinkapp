
## Three features to implement

### 1. Bulk Actions Toolbar — AssignmentsTab

**What changes in `AssignmentsTab.tsx`:**
- Add `selectedIds: Set<string>` state
- Add a `Checkbox` to each assignment card (left side, before the title)
- When ≥1 item is selected, show a sticky bulk-actions bar at the top of the list:
  - "X selected" label
  - "Mark all complete" button → batch `UPDATE status='completed'` for all selected IDs in `therapist_assignments`
  - "Delete selected" button → batch `DELETE` for all selected IDs, with a confirm `AlertDialog`
  - "Clear" button
- Select-all checkbox in the header filters row (selects only the currently filtered items)
- After bulk action: clear selection, call `onRefresh()`
- Add i18n keys: `assignments.selectAll`, `assignments.selected`, `assignments.bulkComplete`, `assignments.bulkDelete`, `assignments.bulkDeleteConfirm`, `assignments.bulkDeleteConfirmDesc`

**No DB migration** — `therapist_assignments` already supports UPDATE and DELETE.

---

### 2. Session Slot Proposal Flow — new DB table + UI

This is a new feature. The therapist proposes 2–3 time slots; the client sees them and accepts one, which auto-creates the video session.

**DB migration — new table `session_slot_proposals`:**
```sql
CREATE TABLE public.session_slot_proposals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_client_id uuid NOT NULL REFERENCES public.therapist_clients(id) ON DELETE CASCADE,
  proposed_by uuid NOT NULL,
  status text NOT NULL DEFAULT 'pending', -- pending | accepted | declined | expired
  accepted_slot_index integer,
  message text,
  created_at timestamptz DEFAULT now(),
  expires_at timestamptz DEFAULT (now() + interval '7 days'),
  slot_1 timestamptz NOT NULL,
  slot_2 timestamptz,
  slot_3 timestamptz
);
ALTER TABLE public.session_slot_proposals ENABLE ROW LEVEL SECURITY;
-- Therapists can insert/read/update for their own client connections
-- Clients can read and update (accept/decline) proposals for their connection
```
RLS:
- Therapist SELECT/INSERT/UPDATE: `therapist_client_id IN (SELECT id FROM therapist_clients WHERE therapist_user_id = auth.uid())`
- Client SELECT/UPDATE: `therapist_client_id IN (SELECT id FROM therapist_clients WHERE client_user_id = auth.uid())`

**New component `ProposeSessionDialog.tsx`:**
- Opened from `ClientDetailSheet` action bar with a new "Schedule" button replacing the old video session button
- Form: 3 date-time pickers (slot 1 required, slots 2–3 optional), optional message, 30/45/60 min duration select
- On submit: inserts into `session_slot_proposals`, creates a `message_notification` for the client of type `session_request`
- "Cancel" closes dialog

**Update `ClientDetailSheet.tsx`:**
- Replace the "Workspace" button's calendar icon with a `Calendar` + "Schedule" shortcut button that opens `ProposeSessionDialog`

**Client-side view — `SessionSlotPicker.tsx`** (shown on the client's My Therapist page):
- Fetches pending proposals for the client
- Shows each proposed slot as a selectable button
- "Accept" sets `status='accepted'`, `accepted_slot_index=N`, then calls `useVideoSessions().createSession()` with that slot's timestamp
- "Decline All" sets `status='declined'`

**Update `TherapistWorkspace.tsx` sessions tab:**
- Show pending proposals with their status alongside existing scheduled sessions
- When a proposal is accepted, the video session auto-appears via the existing `useVideoSessions` hook

---

### 3. End-to-end verification via browser

After implementing features 1 and 2, use the browser to verify:
- Delete note hover button visible in workspace
- Client name save + page reload persistence
- Search and filter chips in clients tab
- Cancel pending invite button

---

## File plan

| File | Action |
|---|---|
| DB migration | New `session_slot_proposals` table with RLS |
| `AssignmentsTab.tsx` | Add checkboxes, selection state, bulk-action bar |
| `ClientDetailSheet.tsx` | Add "Schedule" shortcut button, wire `ProposeSessionDialog` |
| `ProposeSessionDialog.tsx` | New — therapist-side slot proposal form |
| `SessionSlotPicker.tsx` | New — client-side acceptance card (placed on My Therapist page) |
| `src/pages/MyTherapist.tsx` | Mount `SessionSlotPicker` if pending proposals exist |
| `en/therapist.json` + `es/therapist.json` | Add bulk-action keys + scheduling keys |
| `index.ts` | Export new components |

**Order of execution:**
1. DB migration
2. `ProposeSessionDialog` + `SessionSlotPicker` components
3. `AssignmentsTab` bulk actions
4. Wire `ClientDetailSheet` + `MyTherapist` page
5. Locale keys
6. Browser verification
