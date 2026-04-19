

## Goal
Send an email notification when a Theralink message (therapist ↔ client) hasn't been opened within 1 hour of being sent.

## Approach

**Trigger source**: `therapist_client_messages` table — messages where `read_at IS NULL` and `created_at < now() - 1 hour`. We also need to avoid sending duplicate emails for the same message.

**Architecture** (use Lovable's built-in email infrastructure — already partially in place via Resend, but we'll add the proper transactional email pipeline):

1. **DB column**: Add `unread_email_sent_at timestamptz` to `therapist_client_messages` so we never email twice per message.

2. **Cron-driven Edge Function** `send-unread-message-emails` (runs every 10 min via pg_cron):
   - Query messages where `read_at IS NULL`, `created_at < now() - interval '1 hour'`, and `unread_email_sent_at IS NULL`.
   - For each, look up recipient (therapist or client) via `therapist_clients` join → fetch `profiles.email` + `profiles.nickname`.
   - Skip if recipient has `notifications_email = false` in profile preferences (respect existing settings).
   - Send a transactional email via `send-transactional-email` with template `unread-message-notification`.
   - Mark `unread_email_sent_at = now()` on the message.

3. **React Email template** `unread-message-notification.tsx`:
   - "You have an unread message on Theralink"
   - Body: "[Sender nickname] sent you a message 1 hour ago. Open Theralink to read it."
   - CTA button → `https://theralinkapp.me/dashboard` (clients) or `/therapist` (therapists). Pass via `templateData.url`.
   - Brand: Forest Green primary, Theralink wordmark.

4. **Email infrastructure setup**: Run `setup_email_infra` + `scaffold_transactional_email` (one-time) so we use the proper queue + suppression + unsubscribe pipeline. Domain `theralinkapp.me` is already verified per memory.

5. **Cron schedule**: pg_cron job hitting `send-unread-message-emails` every 10 minutes.

## Files to add / change

- **New migration**: `ALTER TABLE therapist_client_messages ADD COLUMN unread_email_sent_at timestamptz;` + index on `(read_at, created_at, unread_email_sent_at) WHERE read_at IS NULL`.
- **New edge function**: `supabase/functions/send-unread-message-emails/index.ts`.
- **New template**: `supabase/functions/_shared/transactional-email-templates/unread-message-notification.tsx` + register in `registry.ts`.
- **pg_cron job**: scheduled every 10 minutes.
- **Config**: `supabase/config.toml` add `[functions.send-unread-message-emails] verify_jwt = false`.

## Notes / decisions
- 1-hour threshold is enforced in SQL (`created_at < now() - interval '1 hour'`).
- We email **only the recipient** (the user who is NOT the sender).
- Idempotency key: `unread-msg-{message.id}` — guarantees no double-send even if cron retries.
- Respect `profiles` notification preferences if present (graceful skip).
- Recipient route is role-aware (mirrors `MessageNotificationBell` logic).

