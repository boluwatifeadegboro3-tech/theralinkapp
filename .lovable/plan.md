## Goal

When a therapist's Starter/Pro subscription lapses (failed/missed payment), retain all their clients but restrict active interaction to 3 clients until payment resumes.

## Behavior

- Clients are NEVER deleted or unlinked — the `therapist_clients` rows stay intact.
- The system auto-picks) **3 clients** they can still message, schedule sessions with, view check-ins/digests for, and assign homework to.
- All other clients become **"locked"** for the therapist: visible in the list with a lock badge + "Resume access" upsell, but messaging, scheduling, notes, assignments, and digests are blocked.
- Clients on the locked side keep full access to their own TheraLink data (journals, check-ins, AI, etc.) — only the therapist-side interaction is gated. They see a soft banner: "Your therapist's plan is paused — sessions resume once they renew."
- Once payment resumes (Stripe `invoice.payment_succeeded` / subscription back to `active`), all locks lift automatically.

## Technical Plan

### 1. Subscription state

- Extend `therapist_subscriptions.status` usage: treat `past_due`, `unpaid`, `canceled` (with grace period elapsed) as **lapsed**. Add a derived flag in `check-therapist-subscription` edge function: `lapsed: boolean` and `effectiveTier: 'free' | tier`. When lapsed, `effectiveClientLimit = 3` but real `tier` stays Starter/Pro for billing UI.
- Add nullable `lapsed_at timestamptz` column to `therapist_subscriptions` to drive UI countdowns and audit.

### 2. Active vs locked client selection

- Add `is_locked_by_billing boolean DEFAULT false` to `therapist_clients`.
- New RPC `enforce_therapist_billing_lock(p_therapist_id uuid)` (security definer):
  - If subscription is lapsed and active (`status='active'`, `is_locked_by_billing=false`) client count > 3, lock the **oldest-activity** clients beyond the top 3 by `last_interaction_at` (or `connected_at` fallback).
  - If subscription is healthy, set `is_locked_by_billing=false` on all of the therapist's clients.
- Edge function `check-therapist-subscription` calls this RPC after writing the latest status, so locks reconcile on every check.
- Add `select-active-clients` RPC `therapist_set_active_clients(p_client_ids uuid[])` so the therapist can manually choose which 3 stay active while lapsed (validates count ≤ 3, validates ownership).

### 3. Stripe webhook hook

- Reuse existing customer-portal/check-subscription flow; add periodic reconciliation (already runs every 60s in `useTherapistSubscription`). On every refresh, if `lapsed` flipped true → call lock RPC; if flipped false → call unlock RPC. No new webhook required (keeps scope tight).

### 4. RLS / interaction gates

Add `is_locked_by_billing = false` predicates to the therapist-side write/read policies on:

- `therapist_client_messages` (INSERT by therapist)
- `therapist_client_video_sessions` (INSERT/UPDATE by therapist)
- `therapist_session_notes`, `therapist_assignments`, `pre_session_digests` (INSERT/UPDATE by therapist)
- Use a small helper `is_client_billing_locked(p_therapist_client_id uuid)` security-definer function to keep policies clean.
Reads stay open so the therapist can still see history; only new interactions are blocked.

### 5. Edge function guards (defense in depth)

- `respond-session-request`, `draft-session-note`, `generate-pre-session-digest`, `send-therapist-reply-push`, `notify-therapist-session-request`: short-circuit with a clear error if `therapist_clients.is_locked_by_billing = true`.

### 6. UI changes

- `SubscriptionStatusBanner`: when `lapsed`, switch to amber/destructive variant: "Payment failed — access limited to 3 clients. Update billing." with a button to Stripe customer portal.
- `TherapistDashboardView` / `ClientListRow`: show a lock icon + muted styling on locked rows; clicking opens a modal "Locked while billing is paused — update payment or swap this client into your 3 active slots."
- New `ActiveClientPicker` modal: lists all clients, lets therapist toggle exactly 3 active ones (calls `therapist_set_active_clients`). Surfaced from the banner and from any locked client row.
- `ChatWindow` / `SessionScheduler` / `HomeworkAssign` / `SOAPNoteEditor`: detect `is_locked_by_billing` and replace the composer/CTA with the upsell card.
- Client-side `MyTherapist.tsx`: when their `therapist_clients.is_locked_by_billing = true`, show a soft banner ("Your therapist is updating their plan — direct messaging is paused. You still have full access to your own tools."). No mention of payment specifics.

### 7. Tier semantics for the existing `canAddClient` check

- `useTherapistSubscription.canAddClient` becomes: `currentActiveClientCount < effectiveClientLimit`. So while lapsed, they cannot add a new client beyond 3. Existing locked clients do not count toward the active 3 limit.

### Migration summary

- Add `therapist_subscriptions.lapsed_at`.
- Add `therapist_clients.is_locked_by_billing` + index `(therapist_user_id, is_locked_by_billing)`.
- New functions: `enforce_therapist_billing_lock`, `therapist_set_active_clients`, `is_client_billing_locked`.
- Update RLS policies on the 5 interaction tables above. Include GRANTs verbatim.

### Out of scope

- New Stripe webhook endpoint (relying on polling + check-subscription which already runs).
- Refunds, dunning emails, partial-month proration — handled by Stripe directly.
- Hiding clients entirely or auto-archiving — explicitly NOT done; data stays visible.