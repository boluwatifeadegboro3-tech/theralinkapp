
## Full audit: therapist console improvement list

After reading every component, here's everything worth improving, ordered by impact.

---

### 1. Hardcoded strings in `SessionNotesEditor.tsx` — not using i18n at all

Every label in the notes editor is raw English: "New Session Notes", "Session Type", "Session Date", "Session Notes", "Key Themes", "Action Items for Client", "Next Session Focus", "Save Session Notes", "Saving…". None use `useTranslation`. Also, `SESSION_TYPE_LABELS` in `SessionNotesHistory.tsx` is a hardcoded English map rather than i18n keys.

**Fix:** Wire `useTranslation('therapist')` in both files, add keys to the locale JSON files.

---

### 2. Hardcoded strings in `SessionNotesHistory.tsx`

Labels: "Session Notes History", "No session notes yet. Add your first notes above.", "notes", "Session Notes", "Key Themes", "Action Items", "Next Session Focus", "Delete note", "Delete Session Note?", "This cannot be undone…", "Cancel", "Delete", "Deleting…". All raw English.

**Fix:** Same as above — i18n all of these.

---

### 3. `PendingClientCard.tsx` — toast strings hardcoded

"Invitation cancelled" and "Failed to cancel invitation" are hardcoded English `toast` strings (uses `sonner`, not the `useTranslation` hook). The "Pending" badge and "Invited …" text are also not translated.

**Fix:** Add `useTranslation('therapist')` and use existing or new keys.

---

### 4. `ModerationTab.tsx` — entirely hardcoded English, no i18n

This is the largest offender. Every label, heading, badge, toast, dialog, and description in the 526-line component uses raw English. It uses `useToast` from radix but could switch to translated strings.

**Fix:** Add `useTranslation` and migrate all visible strings.

---

### 5. `TherapistStatsGrid.tsx` — two "Unread Messages" strings still hardcoded

Line 53: `'Unread Messages'` and line 54: `'Awaiting your reply'` / `'All caught up'` are raw strings not using `t()`. The rest of the card uses `t()`.

**Fix:** Add 3 new keys to the locale JSON and call `t()`.

---

### 6. `ClientCard.tsx` — inline mood/check-in labels hardcoded

Line 183: `"Mood {val}/10"` — uses hardcoded "Mood" string, not `t('insights.mood')`. Line 186–187: `"pending"` label is hardcoded. Line 190: `"Checked in {time}"` is hardcoded and not translated.

**Fix:** Replace with `t('insights.mood')`, `t('assignments.pending')`, and a new `t('clients.checkedIn', { time })` key.

---

### 7. Milestones in Workspace have no delete option

In `TherapistWorkspace.tsx`, goals have a delete button (`deleteGoal`) but milestones are append-only — once added there is no way to remove a milestone. This is inconsistent UX.

**Fix:** Add a delete button (with `group-hover` visibility, matching goal cards) to each milestone row, wired to a `deleteMilestone` function.

---

### 8. `SessionNotesHistory.tsx` delete button invisible due to missing `group` class

Line 170: The `CollapsibleTrigger` div has class `bg-muted/50 hover:bg-muted/80` but **no `group` class**. The delete `Button` on line 201 has `opacity-0 group-hover:opacity-100` — it can never become visible because there's no parent `group`. Only the duplicate delete button inside the expanded content (line 219) works.

**Fix:** Add `group` to the `CollapsibleTrigger` div's className.

---

### 9. `ClientDetailSheet.tsx` — no quick-action buttons

The slide-over shows a summary but has no actionable shortcuts. A therapist who spots a risk flag or wants to send a message has to close the sheet, find the client card, and click there. The sheet has no "Chat", "Generate Prep" or "View in Workspace" buttons.

**Fix:** Add a compact action bar at the bottom of the `SheetHeader` with Chat, Session Prep, and "Open in Workspace" icon buttons.

---

### 10. `TherapistInsightDashboard.tsx` — hardcoded "Report exported" and "Export failed" toasts

Lines 128–129 and 131: Both toast messages are hardcoded English despite the rest of the component using `t()`.

**Fix:** Add `t('insights.reportExported')` and `t('insights.exportFailed')` keys and replace.

---

### 11. `TherapistWorkspace.tsx` — hardcoded "PDF exported" and "Export failed" toasts (lines 194–196)

Same issue as insight dashboard. Lines 194 and 196 use raw English toast descriptions.

**Fix:** Add `t('workspace.pdfExported')` / `t('workspace.exportFailed')` and replace.

---

## Summary of files to change

| File | What changes |
|---|---|
| `SessionNotesEditor.tsx` | Full i18n: all labels, session types, quick themes, save button |
| `SessionNotesHistory.tsx` | Full i18n + fix `group` class on collapsible trigger so delete btn shows on hover |
| `PendingClientCard.tsx` | i18n for badge, date label, toast strings |
| `ModerationTab.tsx` | i18n for all visible strings |
| `TherapistStatsGrid.tsx` | i18n for 3 remaining hardcoded strings |
| `ClientCard.tsx` | i18n for mood label, "pending" count, "Checked in" time |
| `TherapistWorkspace.tsx` | Add milestone delete + i18n 2 toast strings |
| `TherapistInsightDashboard.tsx` | i18n 2 toast strings |
| `ClientDetailSheet.tsx` | Add action bar (Chat, Prep, Workspace) to sheet header |
| `en/therapist.json` + `es/therapist.json` | Add all new keys |

No DB migrations required. All changes are front-end only.
