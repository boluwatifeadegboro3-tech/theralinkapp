
ALTER TABLE public.therapist_client_messages
  ADD COLUMN IF NOT EXISTS unread_email_sent_at timestamptz;

CREATE INDEX IF NOT EXISTS idx_tcm_unread_pending
  ON public.therapist_client_messages (created_at)
  WHERE read_at IS NULL AND unread_email_sent_at IS NULL;

-- Schedule the unread-message email job every 10 minutes.
DO $$
DECLARE
  v_service_key text;
  v_supabase_url text := 'https://wkhdtaxhbsfuwvyofesz.supabase.co';
BEGIN
  -- Reuse the same service-role key the email queue uses
  SELECT decrypted_secret INTO v_service_key
  FROM vault.decrypted_secrets
  WHERE name = 'email_queue_service_role_key'
  LIMIT 1;

  IF v_service_key IS NULL THEN
    RAISE NOTICE 'service role vault secret not found; skipping cron schedule';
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
        headers := jsonb_build_object(
          'Content-Type', 'application/json',
          'Authorization', 'Bearer ' || %L
        ),
        body := '{}'::jsonb
      );
      $job$,
      v_supabase_url || '/functions/v1/send-unread-message-emails',
      v_service_key
    )
  );
END $$;
