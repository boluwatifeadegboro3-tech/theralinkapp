-- Three separate migrations (20260419052417, 20261001000003,
-- 20261003225120) each tried to schedule a cron job that depends on the
-- `email_queue_service_role_key` vault secret, and each one silently no-ops
-- (RAISE NOTICE only, no error) if that secret isn't present at the moment
-- the migration runs. Nothing in this repo's history confirms that secret
-- was ever actually added to this project's Vault — the migration comments
-- describe it as something that "was meant to be scheduled... outside of
-- version-controlled migrations," never verified. If it was missing when
-- any of those three ran, the matching cron job was never created, and the
-- symptom is silent: notification preferences are all honored correctly in
-- code, rows queue up in `notifications`/`email_send_log` with nothing ever
-- flipping `emailed_at`, and nobody is ever actually emailed.
--
-- This migration changes nothing structurally — it just re-attempts all
-- three cron schedules in one place, so that adding the missing secret (via
-- the Supabase dashboard's Vault UI) and re-running migrations is enough to
-- self-heal all three at once, without having to track down which of the
-- three original migrations to re-apply. Safe to run any number of times:
-- unschedules-then-reschedules each job by name, and still no-ops cleanly
-- (RAISE NOTICE, no error) if the secret is still missing.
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
    RAISE NOTICE 'email_queue_service_role_key vault secret still not found; send-unread-message-emails, process-email-queue, and send-notification-emails remain unscheduled. Add the secret in Supabase Dashboard > Project Settings > Vault, then re-run this migration (or any migration) to pick it up.';
    RETURN;
  END IF;

  PERFORM cron.unschedule('send-unread-message-emails')
  WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'send-unread-message-emails');
  PERFORM cron.schedule(
    'send-unread-message-emails',
    '*/10 * * * *',
    format(
      $job$
      SELECT net.http_post(
        url := %L,
        headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || %L),
        body := '{}'::jsonb
      );
      $job$,
      v_supabase_url || '/functions/v1/send-unread-message-emails',
      v_service_key
    )
  );

  PERFORM cron.unschedule('process-email-queue')
  WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'process-email-queue');
  BEGIN
    PERFORM cron.schedule(
      'process-email-queue',
      '5 seconds',
      format(
        $job$
        SELECT net.http_post(
          url := %L,
          headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || %L),
          body := '{}'::jsonb
        );
        $job$,
        v_supabase_url || '/functions/v1/process-email-queue',
        v_service_key
      )
    );
  EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'cron.schedule with a seconds-based interval failed (%), falling back to once-a-minute scheduling', SQLERRM;
    PERFORM cron.schedule(
      'process-email-queue',
      '* * * * *',
      format(
        $job$
        SELECT net.http_post(
          url := %L,
          headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || %L),
          body := '{}'::jsonb
        );
        $job$,
        v_supabase_url || '/functions/v1/process-email-queue',
        v_service_key
      )
    );
  END;

  PERFORM cron.unschedule('send-notification-emails')
  WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'send-notification-emails');
  PERFORM cron.schedule(
    'send-notification-emails',
    '*/10 * * * *',
    format(
      $job$
      SELECT net.http_post(
        url := %L,
        headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || %L),
        body := '{}'::jsonb
      );
      $job$,
      v_supabase_url || '/functions/v1/send-notification-emails',
      v_service_key
    )
  );
END $$;
