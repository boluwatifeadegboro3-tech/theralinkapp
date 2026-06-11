## What's wrong

The external-client invite **is** firing correctly:
- `external_clients` row created with email `tasklyteam@gmail.com`
- `invite_sent_at` is stamped
- `send-external-client-invite` ran and enqueued an email
- `email_send_log` row exists with `status = pending`
- The rendered email (Theralink invite, accept link) is sitting in the `transactional_emails` pgmq queue

But the queue worker isn't draining it:
- Message `msg_id 6` has been in the queue ~6+ minutes, `read_ct = 0` (never picked up)
- `process-email-queue` cron boots every 5s but immediately shuts down without consuming
- 5 older messages are also stuck in `transactional_emails_dlq`

This matches the documented "401/403 after service-role key rotation → vault secret stale" failure mode for the queue worker. No template/code change on our side will fix it — the worker auth needs to be refreshed.

## Plan

1. **Refresh the email queue auth** by re-running `email_domain--setup_email_infra` (idempotent; refreshes the `email_queue_service_role_key` vault secret the cron uses to call `process-email-queue`).
2. **Verify drain** — wait ~10s, then confirm:
   - `pgmq.q_transactional_emails` length drops to 0
   - `email_send_log` row for `tasklyteam@gmail.com` flips from `pending` → `sent`
   - `process-email-queue` logs show actual processing (not just boot/shutdown)
3. **Re-trigger the invite** for the existing Testing/`tasklyteam@gmail.com` external client by calling `send-external-client-invite` once more (the previous send already stamped `invite_sent_at`, but we need a fresh queue entry now that the worker is healthy) — or simply confirm the original stuck message goes out once the queue resumes.
4. **Inspect the 5 DLQ messages** to see whether any are recoverable invite emails worth re-queuing, or if they're all old/expired and safe to leave.

## Not in scope

- No changes to `send-external-client-invite`, the email template, `AddClientDialog`, or the "Email (optional)" field — all of that is already wired correctly.
- No DNS / domain changes — `notify.theralinkapp.me` is active and the message rendered fine.
