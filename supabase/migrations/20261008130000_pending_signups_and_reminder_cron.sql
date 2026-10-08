-- Tracks someone who typed a valid email into the signup form but never
-- finished creating an account, so a one-time reminder email with a direct
-- resume link can be sent. Holds raw, unverified emails from anonymous
-- visitors, so it is never exposed to the client directly: the only writer
-- is the record-partial-signup edge function (service role), and the only
-- reader is the send-signup-reminder-emails cron function (service role).
-- RLS is enabled with zero policies, which denies every client role
-- (anon/authenticated) by default — service role bypasses RLS entirely.
CREATE TABLE IF NOT EXISTS public.pending_signups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  first_entered_at timestamptz NOT NULL DEFAULT now(),
  last_entered_at timestamptz NOT NULL DEFAULT now(),
  reminder_sent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT pending_signups_email_unique UNIQUE (email)
);

ALTER TABLE public.pending_signups ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_pending_signups_reminder_lookup
  ON public.pending_signups (first_entered_at)
  WHERE reminder_sent_at IS NULL;

-- Same self-healing, vault-secret-gated cron pattern already used for
-- send-reengagement-email / send-unread-message-emails / etc
-- (20261006190000_retry_schedule_email_crons.sql). No-ops cleanly if the
-- email_queue_service_role_key vault secret isn't present yet.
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
    RAISE NOTICE 'email_queue_service_role_key vault secret not found; send-signup-reminder-emails remains unscheduled. Add the secret in Supabase Dashboard > Project Settings > Vault, then re-run this migration (or any migration) to pick it up.';
    RETURN;
  END IF;

  PERFORM cron.unschedule('send-signup-reminder-emails')
  WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'send-signup-reminder-emails');
  PERFORM cron.schedule(
    'send-signup-reminder-emails',
    '*/15 * * * *',
    format(
      $job$
      SELECT net.http_post(
        url := %L,
        headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || %L),
        body := '{}'::jsonb
      );
      $job$,
      v_supabase_url || '/functions/v1/send-signup-reminder-emails',
      v_service_key
    )
  );
END $$;
