-- Companion to 20261006190000_retry_schedule_email_crons.sql, which
-- re-attempted send-unread-message-emails / process-email-queue /
-- send-notification-emails against the email_queue_service_role_key vault
-- secret. The remaining notification-related cron jobs share the exact
-- same risk and were never covered by that retry:
--
-- - send-wellbeing-reminders-hourly (Daily Check-in Reminder + Weekly
--   Progress Summary) was created by 20260829144523 by copying the
--   *command string* of send-checkin-reminder-daily, textually swapping
--   the function name in — so if send-checkin-reminder-daily didn't exist
--   at that point (see below), this job was never created either, and
--   still isn't, even after the secret is added, since nothing re-runs a
--   one-time COPY once its source is gone (send-checkin-reminder-daily
--   was deliberately unscheduled as redundant by 20261003225120).
-- - circle-prestart-reminder-every-minute, circle-session-reminder-daily,
--   send-daily-quotes (Daily Inspirational Quote), streak-reminder-daily,
--   therapist-weekly-review-sunday, and the three wellness-nudge-* jobs
--   were (re)scheduled by 20260711163834 inside a DO block that used
--   RAISE EXCEPTION — not a soft no-op — the moment the vault secret
--   was missing. A hard exception rolls back that entire migration's
--   transaction, so if the secret wasn't present when it ran, none of
--   its cron scheduling took effect.
--
-- Whether the underlying cause was "never scheduled" or "scheduled once
-- with since-invalid auth," the fix is the same: unschedule by name (a
-- no-op if the name doesn't exist) and reschedule fresh against whatever
-- the vault secret resolves to right now. Safe to run any number of
-- times. Still only a soft RAISE NOTICE (never RAISE EXCEPTION) when the
-- secret is missing, so this migration itself can never block the ones
-- after it regardless of Vault state.
DO $$
DECLARE
  v_service_key text;
  v_base text := 'https://wkhdtaxhbsfuwvyofesz.supabase.co/functions/v1/';
  v_headers text;
BEGIN
  SELECT decrypted_secret INTO v_service_key
  FROM vault.decrypted_secrets
  WHERE name = 'email_queue_service_role_key'
  LIMIT 1;

  IF v_service_key IS NULL THEN
    RAISE NOTICE 'email_queue_service_role_key vault secret still not found; circle reminders, the daily quote, streak/weekly-review/wellness nudges, and the Daily Check-in Reminder + Weekly Progress Summary cron remain unscheduled. Add the secret in Supabase Dashboard > Project Settings > Vault, then re-run migrations to pick it up.';
    RETURN;
  END IF;

  v_headers := format('{"Content-Type":"application/json","Authorization":"Bearer %s"}', v_service_key);

  PERFORM cron.unschedule('circle-prestart-reminder-every-minute')
  WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'circle-prestart-reminder-every-minute');
  PERFORM cron.schedule('circle-prestart-reminder-every-minute', '* * * * *',
    format($q$SELECT net.http_post(url:='%ssend-circle-session-prestart', headers:='%s'::jsonb, body:='{}'::jsonb);$q$, v_base, v_headers));

  PERFORM cron.unschedule('circle-session-reminder-daily')
  WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'circle-session-reminder-daily');
  PERFORM cron.schedule('circle-session-reminder-daily', '0 7 * * *',
    format($q$SELECT net.http_post(url:='%ssend-circle-session-reminder', headers:='%s'::jsonb, body:='{}'::jsonb);$q$, v_base, v_headers));

  PERFORM cron.unschedule('send-daily-quotes')
  WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'send-daily-quotes');
  PERFORM cron.schedule('send-daily-quotes', '0 8 * * *',
    format($q$SELECT net.http_post(url:='%ssend-daily-quote', headers:='%s'::jsonb, body:='{}'::jsonb);$q$, v_base, v_headers));

  PERFORM cron.unschedule('streak-reminder-daily')
  WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'streak-reminder-daily');
  PERFORM cron.schedule('streak-reminder-daily', '0 20 * * *',
    format($q$SELECT net.http_post(url:='%ssend-streak-reminder', headers:='%s'::jsonb, body:='{}'::jsonb);$q$, v_base, v_headers));

  PERFORM cron.unschedule('therapist-weekly-review-sunday')
  WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'therapist-weekly-review-sunday');
  PERFORM cron.schedule('therapist-weekly-review-sunday', '0 8 * * 0',
    format($q$SELECT net.http_post(url:='%ssend-therapist-weekly-review', headers:='%s'::jsonb, body:='{}'::jsonb);$q$, v_base, v_headers));

  PERFORM cron.unschedule('wellness-nudge-morning')
  WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'wellness-nudge-morning');
  PERFORM cron.schedule('wellness-nudge-morning', '0 8 * * *',
    format($q$SELECT net.http_post(url:='%ssend-wellness-nudge', headers:='%s'::jsonb, body:='{"type":"morning"}'::jsonb);$q$, v_base, v_headers));

  PERFORM cron.unschedule('wellness-nudge-midday')
  WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'wellness-nudge-midday');
  PERFORM cron.schedule('wellness-nudge-midday', '0 13 * * *',
    format($q$SELECT net.http_post(url:='%ssend-wellness-nudge', headers:='%s'::jsonb, body:='{"type":"midday"}'::jsonb);$q$, v_base, v_headers));

  PERFORM cron.unschedule('wellness-nudge-night')
  WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'wellness-nudge-night');
  PERFORM cron.schedule('wellness-nudge-night', '30 21 * * *',
    format($q$SELECT net.http_post(url:='%ssend-wellness-nudge', headers:='%s'::jsonb, body:='{"type":"night"}'::jsonb);$q$, v_base, v_headers));

  -- Scheduled directly (not copied from another job's command) so it no
  -- longer depends on send-checkin-reminder-daily existing at all — that
  -- job is deliberately gone for good (20261003225120), while this one
  -- (per-user local-hour aware, covers both the check-in reminder and the
  -- weekly summary) is the real, still-current job.
  PERFORM cron.unschedule('send-wellbeing-reminders-hourly')
  WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'send-wellbeing-reminders-hourly');
  PERFORM cron.schedule('send-wellbeing-reminders-hourly', '10 * * * *',
    format($q$SELECT net.http_post(url:='%ssend-wellbeing-reminders', headers:='%s'::jsonb, body:='{}'::jsonb);$q$, v_base, v_headers));
END $$;
