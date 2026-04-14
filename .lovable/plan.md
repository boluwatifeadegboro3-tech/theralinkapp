

# External Clients — Session Prep & Check-in Compatibility

## Problem

External clients have no `client_user_id` (it's null). The frontend passes this null value everywhere — to the session prep edge function, snapshot strip, overview tab, and client selector — causing 403 errors and broken UI.

External clients also have no check-in data, mood tracking, or risk flags since they don't use TheraLink. The UI needs graceful empty states for these features.

## Changes

### 1. Use a unified client identifier

Throughout the therapist components, use a computed `effectiveClientId` that returns `client_user_id` for internal clients and `external_client_id` for external clients. This ensures the correct ID is passed to the edge function and all queries.

**Files:** `SessionPrepTab.tsx`, `ClientDetailPanel.tsx`, `ClientDetailOverview.tsx`

### 2. Update SessionPrepTab client selector

The `<Select>` dropdown uses `client.client_user_id` as the value — this is null for external clients. Change to use `client.client_user_id || client.external_client_id` as the key/value.

**File:** `SessionPrepTab.tsx` (lines 189, 131)

### 3. Add external client empty states in ClientDetailOverview

For external clients (`client.is_external`), skip the RPC calls for check-ins and risk flags (they'll always fail/return empty). Show a clean informational message: "This client is not on TheraLink — check-in data and mood tracking are not available."

**File:** `ClientDetailOverview.tsx`

### 4. Guard SessionSnapshotStrip for external clients

Skip rendering the snapshot strip when the client is external (no check-in data exists to display).

**Files:** `SessionPrepTab.tsx`, `ClientDetailPanel.tsx`

### 5. Guard SessionNotesEditor/History for external clients

Session notes use `client.client_user_id` as `clientId`. For external clients, pass the `external_client_id` or `therapistClientId` instead so notes can still be written.

**File:** `ClientDetailPanel.tsx`

## Summary

| Component | Internal Client | External Client |
|-----------|----------------|-----------------|
| Session Prep AI | ✅ Works (uses `client_user_id`) | ✅ Fix: pass `external_client_id` |
| Snapshot Strip | ✅ Shows mood/stress | ⬜ Hidden (no data) |
| Overview check-ins | ✅ Shows history | ⬜ Empty state message |
| Session Notes | ✅ Works | ✅ Fix: use correct ID |
| Assignments | ✅ Works | ✅ Works (via `therapist_client_id`) |

## Files Modified
- `src/components/therapist/SessionPrepTab.tsx` — unified client ID in selector and snapshot guard
- `src/components/therapist/ClientDetailPanel.tsx` — pass correct IDs, guard snapshot
- `src/components/therapist/ClientDetailOverview.tsx` — external client empty states
- `src/components/therapist/types.ts` — no changes needed (already has `external_client_id`, `is_external`)

