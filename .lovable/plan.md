

## Fix: Prep Button in Client Detail Should Open Session Prep Tab

### Problem
When clicking the "Prep" button in the client detail sheet, it navigates to `/therapist?tab=sessionPrep&client={id}`. However, the Therapist page only reads the `chat` URL parameter — it never reads `tab` or `client` from the URL. So the session prep tab never opens.

### Solution
Add a URL parameter handler in `src/pages/Therapist.tsx` (similar to the existing `chat` param handler around line 106) that:

1. Reads `tab` param from URL — if it equals `sessionPrep`, sets `activeTab` to `'session-prep'`
2. Reads `client` param from URL — if present, calls `handleSessionPrepClientSelect(clientId)` to load that client's prep
3. Cleans up the URL params after processing (same pattern as the chat handler)

### File Changed

| File | Change |
|---|---|
| `src/pages/Therapist.tsx` | Add a `useEffect` that reads `tab` and `client` URL search params, switches to the session-prep tab, and auto-selects/generates prep for the specified client |

One file, one new effect block (~15 lines).

