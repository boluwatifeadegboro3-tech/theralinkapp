## Problem

The Connections page shows "No connected therapists" even though you accepted a therapist's invite. Root cause found in the database:

- The RPC that accepts a therapist's invite link (`accept_invite_token`) inserts a row into `therapist_clients` with `ON CONFLICT DO NOTHING`.
- If a prior connection with that same therapist existed as `ended` (e.g. from an earlier disconnect or a failed attempt), the re-accept becomes a silent no-op — the row stays `ended`, so the "Connected" tab remains empty even though the frontend showed "Connected" and routed you to `/my-therapist`.
- Confirmed in data: `boluwatifeadegboro3@gmail.com` has an `ended` `therapist_clients` row with `samtife7@gmail.com` from 2026-07-11, matching your reported symptom.

## Fix

1. **Patch `accept_invite_token` RPC** — change `ON CONFLICT DO NOTHING` to `ON CONFLICT (therapist_user_id, client_user_id) DO UPDATE SET status = 'active', connected_at = COALESCE(therapist_clients.connected_at, now())`, so accepting a fresh invite always reactivates the relationship. This matches the behaviour already used by `accept_client_invitation` (the account-based invite flow).

2. **Backfill the stuck row** — reactivate the one legitimate `ended` row that is blocking a real client from seeing their therapist:
   - `client_user_id = c0891ece…` (boluwatifeadegboro3@gmail.com) ↔ `therapist_user_id = 629c04e2…` (samtife7@gmail.com) → set `status = 'active'`, `connected_at = now()`.
   - Leave the self-connection row (samtife7 ↔ samtife7) alone — it's an invalid artifact from earlier testing.

3. **No frontend changes required.** The Connections page query already filters on `status = 'active'`; once the row flips to active it will render immediately on next load.

## Verification

- After the migration, reload Connections → Connected tab should list the therapist.
- Future accepts of a therapist invite token will always land as `active`, even after a previous disconnect.
