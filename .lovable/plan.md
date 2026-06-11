
## 1. Fix "column therapist_clients.therapist_id does not exist" (remove client)

`src/pages/Therapist.tsx` line 474 queries `therapist_clients.therapist_id`, but the real column is `therapist_user_id`. Also the same handler only matches by `client_user_id`, so removing an **external** client (no `client_user_id`) silently does nothing.

- Rename the filter to `therapist_user_id`.
- Pass the row `id` (and `external_client_id` when present) from `ClientCard`/`ClientsTab` so removal works for both registered and external clients: delete by `therapist_clients.id` directly.
- Cascade: `therapist_clients.external_client_id` already has `ON DELETE CASCADE`, so also delete the matching `external_clients` row when removing an external client, so it disappears completely from the list.

## 2. Remove the "Messaging not enabled yet" banner

The orange callout in the client → therapist chat ("Your therapist hasn't turned on between-session messages…") is no longer wanted.

- In `src/hooks/useTherapistClientChat.ts`, stop returning the `therapist_disabled_*` reasons to the UI (keep the RLS fallback toast only on send failure).
- In `src/components/client/TherapistChatWidget.tsx` / `MyTherapist.tsx` chat surface, remove the banner block that renders when `status.allowed === false` for messaging-disabled reasons. Keep the billing-locked and crisis-resource banners.

## 3. Live updates without refresh (realtime everywhere it matters)

Add Supabase realtime subscriptions to the therapist + client surfaces that currently require a page reload:

- Therapist dashboard `clients` list and counts: subscribe to `therapist_clients`, `session_requests`, `therapist_assignments`, `therapist_session_notes`, `risk_flags` filtered by `therapist_user_id = auth.uid()`; re-run `fetchData` on any change.
- Client "My Therapist" view: subscribe to `therapist_clients` and `therapist_assignments` filtered by `client_user_id`/`client_id`.
- Session Notes History and AI Session Prep snapshot: re-fetch when their underlying tables emit changes.
- Migration adds the affected tables to `supabase_realtime` publication where they aren't already.

## 4. Therapist exercise/assignment entry point

`CreateAssignmentDialog` and the `therapist_assignments` plumbing already exist but there is no visible button to open it.

- Add an "Assign exercise" action in two places: the per-client `ClientCard` kebab menu, and a primary button at the top of the Clients view on the therapist dashboard.
- Wire it to `CreateAssignmentDialog` → `handleCreateAssignment` (already implemented in `Therapist.tsx`). The dialog already supports picking from skills/tools and entering custom title + instructions + due date.
- On the client side, ensure `MyTherapist`/`Assignments` view shows the new assignment via the realtime subscription added in step 3.

## 5. Session Notes History — show the actual saved content

The screenshot shows a saved note where only the literal heading "Session Notes" renders. Cause: `SessionNotesHistory.tsx` renders `note.note_content` but the editor stores structured fields (`key_themes`, `action_items`, `next_session_focus`) and may leave `note_content` empty when only structured fields are filled.

- In `SessionNotesHistory.tsx`, render `note_content` plus all structured fields (themes, action items, next focus) and show a clear empty state ("No notes recorded for this session") when everything is blank, instead of just the static word "Session Notes".
- Verify the editor (`SessionNotesEditor.tsx`) writes whatever the therapist typed into `note_content`; if it only writes structured fields, also populate `note_content` with the free-text body.

## 6. Avg Sleep / Avg Energy on AI Session Prep

`SessionSnapshotStrip` already reads `sleep_quality_int` and `energy_level_int` from `check_ins`, but the dashes ("—") show because clients aren't being asked for these values during the daily check-in.

- Add optional Sleep (1–5) and Energy (1–5) inputs to the standard check-in flow (`CheckIn.tsx`) so they actually get recorded; keep them skippable.
- Snapshot strip already aggregates correctly once data exists — no change needed there beyond confirming nulls render as "—".

## 7. External-client invite email

Edge function `send-external-client-invite` invokes `send-transactional-email` with template name `external-client-invite`. Need to:

- Confirm the template is registered in `supabase/functions/_shared/transactional-email-templates/registry.ts`; if missing, scaffold a branded template (`ExternalClientInvite.tsx`) and register it.
- Ensure the dialog that adds an external client actually calls `send-external-client-invite` after insert (currently the dialog only inserts the row).
- Surface success/error toast in the UI and update `external_clients.invite_sent_at` (already done in the function).

## 8. Bottom navigation — fix the cut-off "Weekly Availability" pill

The therapist Console tab pill is overflowing on phone width.

- Make the pill bar horizontally scrollable (`overflow-x-auto`, `flex-nowrap`, no shrink), shorten label to "Availability" under `sm`, and add `snap-x` for nicer scroll. Confirmed scope: presentation only.

## 9. Admin: ban + suspend with duration

Admin currently has no enforcement controls.

**Schema (migration):**
- Add to `profiles`: `is_banned boolean default false`, `suspended_until timestamptz`, `moderation_reason text`, `moderation_updated_at timestamptz`, `moderation_updated_by uuid`.
- New RPC `admin_set_user_moderation(p_user_id uuid, p_action text, p_duration_hours int, p_reason text)` (security definer, checks `has_role(auth.uid(),'admin')`) that sets the fields, writes an `audit_logs` row, and revokes the user's active sessions via `auth.admin` when banned.
- Trigger on login/session: an existing `useAuth` hook check rejects users with `is_banned = true` or `suspended_until > now()` and signs them out with a clear message.

**UI (Admin page):**
- In the Users table, add a "Moderate" action with options: Suspend (24h / 7d / 30d / custom hours) and Ban (permanent). Show current status badge ("Suspended until …", "Banned").
- An "Unban / Reinstate" action clears the fields.

## Out of scope

- New billing logic, new third-party integrations, redesigning the dashboard.

## Technical summary

Files touched: `src/pages/Therapist.tsx`, `src/components/therapist/{ClientCard,ClientsTab,SessionNotesHistory,SessionNotesEditor}.tsx`, `src/components/therapist/dashboard/*`, `src/components/client/{TherapistChatWidget,MyTherapistCard}.tsx`, `src/pages/MyTherapist.tsx`, `src/pages/CheckIn.tsx`, `src/pages/Admin.tsx`, `src/hooks/useTherapistClientChat.ts`, `src/lib/auth.tsx`. New: `supabase/functions/_shared/transactional-email-templates/external-client-invite.tsx` (if missing). Migration: realtime publication adds, profile moderation columns, `admin_set_user_moderation` RPC, audit log entry.
