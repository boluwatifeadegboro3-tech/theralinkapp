-- send-wellbeing-reminders-hourly (added in 20260829144523) already covers
-- the daily check-in reminder correctly — it runs hourly and, as of this
-- round, honors each user's own profiles.preferred_nudge_time. The older
-- send-checkin-reminder-daily job only ever fires once at 09:00 UTC, so it
-- could only ever match a user's preferred hour for people in UTC+0 and is
-- now pure redundancy (occasionally a duplicate push for exactly those
-- users). The send-checkin-reminder function itself is left in place
-- (harmless if untriggered) — only the cron schedule is removed.
DO $$
BEGIN
  PERFORM cron.unschedule('send-checkin-reminder-daily')
  WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'send-checkin-reminder-daily');
END $$;

-- send-notification-emails (which is what actually emails the daily nudge,
-- and every other in-app notification kind that isn't in its own DEDICATED
-- set) has no cron job anywhere in this repo's migration history — the
-- same undocumented "scheduled out-of-band" gap already found and fixed
-- for process-email-queue in 20261001000003. If that out-of-band step
-- never ran for this function either, notifications.emailed_at just stays
-- null forever and nobody gets emailed, regardless of their preferences.
-- Same vault-secret pattern and 10-minute cadence as the other email jobs
-- (send-unread-message-emails); idempotent and safe to re-run.
DO $$
DECLARE
  v_service_key text;
  v_supabase_url text := 'https://wkhdtaxhbsfuwvyofesz.supabase.co';
BEGIN
  SELECT decrypted_secret INTO v_service_key
  FROM vault.decrypted_secrets
  WHERE name = 'email_queue_service_role_key'
  LIMIT 1;

  IF v_service_key IS NULL THEN
    RAISE NOTICE 'email_queue_service_role_key vault secret not found; skipping send-notification-emails cron schedule.';
    RETURN;
  END IF;

  PERFORM cron.unschedule('send-notification-emails')
  WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'send-notification-emails');

  PERFORM cron.schedule(
    'send-notification-emails',
    '*/10 * * * *',
    format(
      $job$
      SELECT net.http_post(
        url := %L,
        headers := jsonb_build_object(
          'Content-Type', 'application/json',
          'Authorization', 'Bearer ' || %L
        ),
        body := '{}'::jsonb
      );
      $job$,
      v_supabase_url || '/functions/v1/send-notification-emails',
      v_service_key
    )
  );
END $$;
