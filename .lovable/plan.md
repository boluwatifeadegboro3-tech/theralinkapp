

## Fix "Prep" Button on Client Card

The "Prep" button on each client card currently calls `onGeneratePrep` which triggers the session prep data fetch, but it does **not** open the Client Detail Panel or navigate to the Prep tab. The user sees nothing happen visually.

### Fix

When the Prep button is clicked, it should:
1. Open the inline Client Detail Panel for that client
2. Auto-navigate to the "prep" tab
3. Trigger the session prep generation

### Changes

**`src/components/therapist/ClientsTab.tsx`**
- Change `onGeneratePrep` handler passed to `ClientCard`: instead of just calling the prep generation, also call `setDetailClient(client)` to open the detail panel
- Add a new state or ref to track which tab to open (e.g. `initialTab`) and pass it to `ClientDetailPanel`

**`src/components/therapist/ClientDetailPanel.tsx`**  
- Accept an optional `initialTab` prop (default `'overview'`)
- Use it as the initial value for `activeTab` state

**`src/components/therapist/ClientCard.tsx`**
- No changes needed — it already calls `onGeneratePrep` which we'll rewire in `ClientsTab`

### Files

| File | Change |
|---|---|
| `src/components/therapist/ClientsTab.tsx` | Add `initialDetailTab` state; set it to `'prep'` + `setDetailClient` when Prep is clicked; pass to `ClientDetailPanel` |
| `src/components/therapist/ClientDetailPanel.tsx` | Accept `initialTab` prop, use as default for `activeTab` |

