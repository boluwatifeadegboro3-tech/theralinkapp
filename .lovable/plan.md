
## Therapist Console — Improvement Areas Identified

After reading all the relevant files, here's what I found and the improvements worth making:

---

### 1. Assignments Tab — poor density & no quick actions
`AssignmentsTab.tsx` is a flat card list with no filtering, no completion controls, and no way to sort by client or status. The "Create Assignment" button is buried in a toolbar above, requiring the user to scroll up.

**Fix**: Add inline status filters (All / Active / Completed), group by client, show a "Mark Complete" button on active assignments, and add a "New Assignment" button within the tab itself.

---

### 2. Pending client cards show no useful information
`PendingClientCard.tsx` just says "Pending Client" with the invite date — no name, no way to resend or cancel. The therapist has no action they can take.

**Fix**: Show the client's resolved nickname/custom label (it's already available in the `client` prop). Add a "Cancel Invitation" button (sets status to `ended`).

---

### 3. Stats grid misses "unread messages" signal
The 4 stats cards cover active clients, pending invites, assignments, and risk flags — but there's no indicator of unread messages across the caseload, which is arguably the most urgent real-time signal.

**Fix**: Replace the less-useful "Pending Invites" card (already duplicated in the Clients tab header) with an "Unread Messages" stat that counts notifications from `message_notifications`. Or add it as a 5th stat.

Actually: keep all 4 but add an unread messages count to the header badge or a 5th metric card.

---

### 4. Session notes editor has no session date picker
`SessionNotesEditor.tsx` always inserts with today's date (`new Date().toISOString().slice(0, 10)`) but therapists often write notes after the session, sometimes days later. No field exists to set the actual session date.

**Fix**: Add a `session_date` date input field, defaulted to today, so notes can be backdated accurately.

---

### 5. Clients tab has hardcoded English text
`ClientsTab.tsx` has hardcoded strings: "No clients yet", "Invite Client", "Active Clients", "Pending Invitations", "Needs Attention". These bypass the i18n system entirely.

**Fix**: Replace with `t()` calls using existing translation keys.

---

### 6. Assignments tab also has hardcoded strings
`AssignmentsTab.tsx` has "No assignments yet", "Create homework assignments...", "Create Assignment" — all hardcoded.

**Fix**: Replace with `useTranslation('therapist')` calls.

---

### 7. Header missing a "quick actions" shortcut
The `TherapistHeader` has only a notification bell and a back button. Therapists often want to quickly jump to "Invite Client" or "New Assignment" from any tab.

**Fix**: Add a small "+" dropdown in the header (visible on desktop) with "Invite Client" and "New Assignment" quick actions.

---

### 8. Session notes history has no delete option
Once a note is saved there's no way to delete it. Therapists occasionally create notes in error.

**Fix**: Add a delete button (with confirm dialog) to each note in `SessionNotesHistory.tsx`.

---

## Files to change

| File | Change |
|---|---|
| `src/components/therapist/SessionNotesEditor.tsx` | Add session date picker field, default today |
| `src/components/therapist/SessionNotesHistory.tsx` | Add delete note with confirm dialog |
| `src/components/therapist/PendingClientCard.tsx` | Show resolved name, add cancel invitation button |
| `src/components/therapist/ClientsTab.tsx` | Wire i18n; add "New Assignment" shortcut CTA |
| `src/components/therapist/AssignmentsTab.tsx` | Add status filter tabs, inline mark-complete, i18n, add new assignment button in-tab |
| `src/components/therapist/TherapistHeader.tsx` | Add quick actions "+" dropdown |
| `src/components/therapist/TherapistStatsGrid.tsx` | Add unread messages count stat (query `message_notifications`) |

These are all front-end-only changes — no DB migrations required. All data is already available via existing queries or RLS-accessible tables.
