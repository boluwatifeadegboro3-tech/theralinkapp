-- Every transactional email (including the admin "new therapist application"
-- notification) is enqueued into the transactional_emails/auth_emails pgmq
-- queues by send-transactional-email, and only actually sent when the
-- process-email-queue Edge Function is invoked. The migration that created
-- those queues (20260419052232_email_infra.sql) documents that the cron job
-- which calls it was meant to be scheduled dynamically via the Supabase
-- Management API, outside of version-controlled migrations - but no such
-- job shows up anywhere in this repo's migration history, so if that
-- out-of-band step never ran (or ran against a different project), queued
-- emails sit forever and nothing is ever sent.
--
-- This is idempotent and safe to run whether or not the job already
-- exists: it unschedules any prior job of the same name first, same as
-- the existing send-unread-message-emails / circle-reminder jobs do.
--
-- process-email-queue itself already checks email_send_state.retry_after_until
-- and simply no-ops when a queue is empty (see its own index.ts), so this
-- job can safely call it unconditionally on a fixed interval rather than
-- re-implementing that gating in SQL.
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
    RAISE NOTICE 'email_queue_service_role_key vault secret not found; skipping process-email-queue cron schedule. Transactional emails will remain queued and unsent until this secret is added and this migration (or an equivalent cron.schedule call) is re-run.';
    RETURN;
  END IF;

  PERFORM cron.unschedule('process-email-queue')
  WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'process-email-queue');

  -- pg_cron supports a '<n> seconds' schedule string in addition to
  -- standard 5-field cron syntax; fall back to once-a-minute cron syntax
  -- if that is rejected on this Postgres/pg_cron build.
  BEGIN
    PERFORM cron.schedule(
      'process-email-queue',
      '5 seconds',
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
          headers := jsonb_build_object(
            'Content-Type', 'application/json',
            'Authorization', 'Bearer ' || %L
          ),
          body := '{}'::jsonb
        );
        $job$,
        v_supabase_url || '/functions/v1/process-email-queue',
        v_service_key
      )
    );
  END;
END $$;
