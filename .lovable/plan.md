
## Current behaviour (audit)

- **Messaging table:** `therapist_client_messages`, accessed via `useTherapistClientChat` (`src/hooks/useTherapistClientChat.ts`) and rendered in `ChatWindow` / `ChatDrawer`. Clients open it from `TherapistChatWidget` (dashboard card "Therapist Connection"), therapists from their command-center inbox.
- **Send flow:** `sendMessage()` does a direct `insert` into `therapist_client_messages` with no gating, no risk scan, and no warning UI.
- **Notifications:** On every send the hook fires `supabase.functions.invoke('send-therapist-reply-push', …)` — this is a **real-time web push** to the recipient (therapist included). There is no Quiet Mode check on the push path; Quiet Mode (`profiles.therapist_quiet_mode`) currently only governs insights/digests UI, not message pushes.
- **Risk detection:** Already exists for check-ins (`CRISIS_KEYWORDS` in `src/pages/CheckIn.tsx`) and AI chat (`support-chat` edge function). **Not** wired into messaging.
- **Therapist controls:** `TherapistSettingsView` exposes availability + bio + Quiet Mode. No "allow client messaging" toggle, no per-client override.
- **Client-side expectations:** No warning, no time-expectation copy.

So today: any connected client can message any therapist, instantly, with a push notification, and no safety net. That's what we're fixing.

## What we'll ship (six behaviours)

### 1. Therapist global toggle — default OFF
- New `profiles.allow_client_messaging boolean not null default false`.
- New section in `TherapistSettingsView` → "Between-session messaging" card with switch + helper copy: *"When off, clients see a notice that you only communicate inside sessions."*

### 2. Per-client override
- New `therapist_clients.messaging_disabled boolean not null default false`.
- In the therapist's client detail panel (command center), add a "Allow messaging from this client" switch. Even if the global toggle is on, flipping this off blocks this specific client.
- Effective rule: `messaging_allowed = profiles.allow_client_messaging AND NOT therapist_clients.messaging_disabled`.

### 3. Persistent crisis warning before sending (client side)
- In `ChatWindow` (client variant), above the input, a non-dismissible banner:
  > *TheraLink isn't for urgent support. If you're in crisis, contact **Samaritans 116 123**, **Shout text 85258**, or **999**. Your therapist may not see your message until your next session.*
- Styled with `bg-destructive/10 border-destructive/30`, with tel:/sms: links.

### 4. Time-expectation helper
- Directly under the textarea:
  > *Your therapist will see this when they next open TheraLink, typically before your next session.*

### 5. Risk detection on every message
- Extract the existing `CRISIS_KEYWORDS` from `CheckIn.tsx` into `src/lib/riskDetection.ts` (single source of truth shared with check-ins).
- On `sendMessage` in `useTherapistClientChat`:
  - If risk language detected on the **client** sending: show an inline `GetHelpModal` (red, with Samaritans/Shout/999/ /get-help) *before* the insert, and tag the inserted row `risk_flagged=true`, `risk_terms=[…]`.
  - On insert, a DB trigger writes a row into `safeguarding_alerts` (new table: `therapist_user_id, client_user_id, source='message', message_id, terms, created_at, acknowledged_at`).
- On the therapist side, `safeguarding_alerts` surfaces as a red banner on the dashboard *regardless of Quiet Mode* and as an entry in their alerts list.

### 6. No real-time push for messages
- Remove the `send-therapist-reply-push` call from `useTherapistClientChat.sendMessage`.
- Messages become "pull on dashboard open" — therapists see them via the existing unread badge + chat list when they sign in / open the dashboard.
- **Exception:** safeguarding alerts (risk-flagged messages) still fire a push, gated by `therapist_quiet_mode.risk_flag_override` (default true). This is the only break-through.

## Gating logic (defense-in-depth)

- **UI:** Client's `ChatWindow` checks the resolved `messaging_allowed` flag (via a new RPC `client_messaging_status(therapist_client_id)` returning `{ allowed, reason }`). When disallowed, show a friendly empty state: *"Your therapist communicates inside sessions only. For urgent support, see /get-help."*
- **DB:** RLS on `therapist_client_messages` INSERT for the **client** sender path tightened to require:
  ```sql
  EXISTS (
    SELECT 1 FROM therapist_clients tc
    JOIN profiles p ON p.id = tc.therapist_user_id
    WHERE tc.id = therapist_client_id
      AND tc.client_user_id = auth.uid()
      AND tc.status = 'active'
      AND p.allow_client_messaging = true
      AND tc.messaging_disabled = false
  )
  ```
  Therapist→client direction stays open (therapists always initiate freely).

## Files

**Migration** (new):
- Add `profiles.allow_client_messaging`, `therapist_clients.messaging_disabled`.
- Add `therapist_client_messages.risk_flagged`, `risk_terms text[]`.
- Create `safeguarding_alerts` table + RLS (therapist sees own; admins).
- Update INSERT policy on `therapist_client_messages`.
- Trigger: on insert if `risk_flagged`, create `safeguarding_alerts` row.
- RPC `client_messaging_status(uuid)`.

**Code:**
- `src/lib/riskDetection.ts` (new, extracted).
- `src/pages/CheckIn.tsx` (use new helper).
- `src/hooks/useTherapistClientChat.ts` — pre-send risk scan, drop push call, surface `messaging_allowed`.
- `src/components/communication/ChatWindow.tsx` — crisis banner, helper text, disabled state, risk modal.
- `src/components/therapist/TherapistSettingsView.tsx` — global messaging toggle card.
- Therapist client detail panel — per-client toggle (locate exact file during implementation; likely `src/components/therapist/clients/ClientDetail*.tsx`).
- Therapist dashboard — `SafeguardingAlertsBanner` (new) reading `safeguarding_alerts where acknowledged_at is null`.
- `supabase/functions/send-therapist-reply-push/index.ts` — restrict to safeguarding-alert path only; called from the trigger handler or from the client immediately after a risk-flagged insert.

## How to test (after ship)

1. **Default off:** Sign in as a brand new therapist. As their connected client, open the chat — input is replaced by *"Your therapist communicates inside sessions only…"*. No send possible. RLS rejects direct insert attempts (verify via Network tab).
2. **Global on:** Therapist flips Settings → Between-session messaging ON. Client refreshes — input is now active, crisis banner above and time-expectation line below are visible and not dismissible.
3. **Per-client off:** Therapist opens that client's panel, toggles "Allow messaging from this client" OFF. Client refreshes — back to the disabled state. Other clients of the same therapist remain unaffected.
4. **Risk detection:** Client types "I want to kill myself." On submit: red modal with Samaritans/Shout/999 appears immediately. Message is still saved with `risk_flagged=true`. Therapist dashboard shows a red `SafeguardingAlertsBanner` regardless of Quiet Mode and receives one push (the only push allowed).
5. **No real-time push for benign messages:** Client sends "thanks for last session." Therapist receives **no** push, no email. On next dashboard open, unread badge increments and message is visible.
6. **Quiet Mode interaction:** Therapist enables "Suppress all notifications" + leaves "Always show safety flags" on. Repeat steps 4 and 5 — benign message still silent (already silent), risk-flagged message still pushes. Turn "Always show safety flags" OFF — risk push is suppressed but the in-app red banner still shows on dashboard open (it's not a notification, it's UI state).
