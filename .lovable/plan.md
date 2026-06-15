## Two fixes

### 1. Journal should be a proper writing space

Today, tapping "New entry" on the Journal tab opens a conversational stepper (`JournalNewEntry.tsx`) with a mode picker → Thera avatar → 3 guided prompts → free-write step. That's a guided reflection, not a journal.

**Change:** Strip `/journal/new` down to a single, calm writing page that opens directly on a blank textarea.

- Remove mode picker, intro screen, guided prompts, free-write step, and "done" celebration.
- Keep one screen:
  - Minimal header (back arrow + "Journal" title + date)
  - Optional one-line title input (auto-derived if left blank, like today)
  - Large auto-growing textarea, focused on mount, placeholder "Write whatever's on your mind…"
  - Character count + "Save entry" button (disabled until non-empty)
  - Draft autosave (reuse `useDraftAutosave('journal_plain', …)` with restore banner)
- On save: insert with `entry_type='journal'`, `mode='free'`, `title` = trimmed title field or first line (existing logic). Then navigate back to `/history` with a toast — no celebration screen.
- Drop `guided` / `plain` modes and the daily-prompt map entirely. If we ever want guided reflection back, it can live as a separate `/reflect` flow — out of scope here.

Styling: match the cream design system used by `/history` (cream bg, Cormorant Garamond for title, DM Sans body, forest green primary).

### 2. Check-in cards show raw keys ("be_heard", "make_sense")

`CheckIn.tsx` writes the user's chosen "what do you need" option into `feeling_tags` using machine ids (`calm_body`, `make_sense`, `be_heard`). `CheckinCard.tsx` renders them verbatim, producing the ugly pills in your first screenshot.

**Change:** Add a small label map and display friendly labels.

- New helper `src/lib/checkin/tagLabels.ts` exporting `formatFeelingTag(tag: string)` with the known taxonomy:
  - `calm_body` → "Calm body"
  - `make_sense` → "Make sense of it"
  - `be_heard` → "Feel heard"
  - Fallback: replace `_` with space and capitalize first letter so any other snake_case tag still reads cleanly.
- Use it in `CheckinCard.tsx` (the tag pills) and in `EntryDetailDialog` wherever feeling tags render.
- No data migration — purely a display fix.

### Out of scope

- No DB schema changes.
- No changes to the check-in flow itself, the History layout, or the Journal tab listing.
- No new translations beyond English labels (matches the rest of the check-in copy).

### Files

- Rewrite: `src/pages/JournalNewEntry.tsx`
- New: `src/lib/checkin/tagLabels.ts`
- Edit: `src/components/history/CheckinCard.tsx`, `src/components/journal/EntryDetailDialog.tsx` (tag rendering only)