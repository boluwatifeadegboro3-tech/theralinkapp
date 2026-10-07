-- process-email-queue was scheduled by 20261001000003 (and re-scheduled by
-- 20261006190000) as the consumer for a pgmq-based transactional_emails/
-- auth_emails queue architecture described in 20260419052232_email_infra.sql.
-- That queue consumer function was never actually built — there is no
-- supabase/functions/process-email-queue directory in this repo, and the
-- producer it was meant to pair with (send-transactional-email) was never
-- built either. Every real transactional email in this app is already sent
-- synchronously via the invokeAppEmail()/sendTemplateEmail() path (no queue
-- involved) — this cron job calling a nonexistent function is pure leftover
-- from an abandoned architecture, not something awaiting a missing secret.
--
-- If the email_queue_service_role_key secret is ever added, this job would
-- start firing every 5 seconds and 404 forever. Unschedule it unconditionally
-- (idempotent, safe to re-run) rather than leaving it gated on that secret.
DO $$
BEGIN
  PERFORM cron.unschedule('process-email-queue')
  WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'process-email-queue');
END $$;
