-- send-reengagement-email already has correct logic (targets profiles with
-- last_active_at older than 1 day, honors reengagement_email_unsubscribed,
-- and self-throttles via last_reengagement_email) but was never actually
-- scheduled anywhere — confirmed by grepping every cron.schedule() call
-- across all prior migrations, none name this function. A comment in
-- 20261008130000_pending_signups_and_reminder_cron.sql claims it "already
-- uses the same self-healing... pattern already used for
-- send-reengagement-email" — that claim is incorrect; this migration is
-- what actually schedules it, following that same self-healing,
-- vault-secret-gated pattern (no-ops cleanly if the secret isn't present
-- yet, safe to re-run any number of times).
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
    RAISE NOTICE 'email_queue_service_role_key vault secret not found; send-reengagement-email remains unscheduled. Add the secret in Supabase Dashboard > Project Settings > Vault, then re-run this migration (or any migration) to pick it up.';
    RETURN;
  END IF;

  PERFORM cron.unschedule('send-reengagement-email')
  WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'send-reengagement-email');
  PERFORM cron.schedule(
    'send-reengagement-email',
    '0 * * * *',
    format(
      $job$
      SELECT net.http_post(
        url := %L,
        headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || %L),
        body := '{}'::jsonb
      );
      $job$,
      v_supabase_url || '/functions/v1/send-reengagement-email',
      v_service_key
    )
  );
END $$;
