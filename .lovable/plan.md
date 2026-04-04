

## Remove Session Prep Preview from Dashboard

The `SessionPrepPreview` component currently renders on the main dashboard view. It should be removed from there — the AI session prep functionality already exists in the dedicated "Session Preparation" tab via `SessionPrepTab`.

### Changes

| File | Change |
|---|---|
| `src/pages/Therapist.tsx` | Remove `<SessionPrepPreview>` from the main dashboard layout (~line 517). Remove its import (~line 41). |

One file, one deletion. The full session prep remains accessible under the Session Preparation tab as intended.

