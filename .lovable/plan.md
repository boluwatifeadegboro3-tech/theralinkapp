# Fix bottom nav + therapist Add button placement

## 1. Bottom nav stays visible while scrolling
`src/components/MobileBottomNav.tsx` currently hides the bar when scrolling down and shows it again when scrolling up. Per the request, the bar should behave "like before" — always visible.

- Remove the `isVisible` state, scroll listener, and `translate-y-full` toggle.
- Keep the fixed positioning, safe-area padding, and active-route styling untouched.

## 2. Remove the stray "Add" pill overlapping Home (screenshot 1)
`AddClientDialog` ships with its own `<DialogTrigger><Button>Add</Button></DialogTrigger>`. In `src/pages/Therapist.tsx` the dialog is rendered twice (lines 569 and 602) purely as a controlled dialog (opened via `setInviteOpen`), so each instance leaks a stray inline "Add" button into the layout — one of them lands above the bottom nav and overlaps Home.

- In `src/components/therapist/AddClientDialog.tsx`, delete the `DialogTrigger`/`Button` block. The component becomes fully controlled via `open` / `onOpenChange`, which is how every caller already uses it.
- No call sites change: `setInviteOpen(true)` from `HomeView`, `ClientsView`, `ClientsTab` empty state, and `FirstClientGuide` already drives it.

## 3. Give the Clients "Add" button breathing room (screenshot 2)
The Add button sitting right under the Active Clients card is the explicit invite CTA inside `ClientsTab.tsx` (rendered via the empty-state / triage area or — after step 2 — needs to be re-added as a clean trailing CTA because removing the trigger removes its only visible affordance on the populated list view).

- In `src/components/therapist/ClientsTab.tsx`, after the Active clients grid (around line 252), add a left-aligned outline button:
  ```
  <div className="pt-6">
    <Button variant="outline" size="sm" onClick={onInviteClick}>
      <UserPlus className="h-4 w-4 mr-2" /> Add
    </Button>
  </div>
  ```
  `pt-6` (24px) gives clear separation from the last client card, matching the calm spacing rhythm used elsewhere.
- The empty-state branch already uses `onInviteClick` with proper spacing — leave it alone.

## Out of scope
No changes to dashboard transitions, focus areas, journal dialog, or any backend/RLS logic. Pure presentation edits in three files.

## Test
- Scroll up/down on Dashboard → bottom nav never hides.
- Therapist → Clients tab: no Add pill overlaps Home icon; a single "Add" button sits ~24px below the last client card.
- Tapping that Add still opens the AddClientDialog (invite + external tabs).
