## Goal
Make connection/request state update live on both sides without page refresh, using Supabase Realtime subscriptions on the relevant tables.

## What I'll change

### 1. Client side — `src/pages/MyTherapist.tsx`
Add a realtime subscription to `therapist_clients` filtered by `client_user_id=eq.{user.id}`. On any INSERT/UPDATE/DELETE, re-run `fetchConnection()`. This means when the therapist accepts (status flips to `active`) or removes the connection, the page swaps from the "no therapist" / pending state to the connected view automatically.

### 2. Client side — `src/components/client/TherapistChatWidget.tsx` and `src/components/client/MyTherapistCard.tsx`
Same subscription pattern so the dashboard widgets reflect a new connection / acceptance immediately.

### 3. Therapist side — `src/pages/Therapist.tsx`
Add a realtime subscription to `therapist_clients` filtered by `therapist_user_id=eq.{user.id}` that calls `fetchData()` on any change. This is what makes a new client request appear in the therapist's list (and removes it on cancel) without refresh.

### 4. Therapist side — `src/components/therapist/TherapistConnectionBanner.tsx`
Subscribe to changes on the same table so the pending-invite banner appears/disappears live.

### 5. Live "Messaging is off" status — `src/hooks/useTherapistClientChat.ts` and `src/components/communication/ChatWindow.tsx`
The orange banner in the screenshot comes from the per-client messaging toggle. Re-resolve `client_messaging_status` when:
- the parent `therapist_clients` row changes (already covered above), or
- the per-client override changes.

Add a subscription on `therapist_clients` (row for this `therapist_client_id`) inside `useTherapistClientChat` that re-runs the status RPC, so when the therapist flips messaging ON the client's input area unlocks live.

### Implementation notes (technical)
- Each subscription uses a unique channel name (e.g. `my-therapist-${user.id}`, `therapist-clients-${user.id}`, `chat-status-${therapistClientId}`) and is torn down in the effect's cleanup with `supabase.removeChannel(channel)`.
- Filters use Postgres Changes `filter: 'column=eq.value'` so each user only receives their own rows (matches existing RLS).
- No database/schema changes are required — `therapist_clients` is already in the `supabase_realtime` publication (it's used elsewhere). If a subscription returns no events I'll add a single migration to `ALTER PUBLICATION supabase_realtime ADD TABLE public.therapist_clients;` (idempotent check first).
- No business-logic changes; this is purely presentation/data-freshness.

## Out of scope
- No changes to how requests are created, accepted, or declined.
- No changes to messaging permissions logic itself — only how quickly the UI notices a change.
