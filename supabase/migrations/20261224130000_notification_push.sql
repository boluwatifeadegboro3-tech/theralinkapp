-- Push for in-app notifications. send-notification-push turns each new
-- notifications row into a Web Push (once, marked by pushed_at), following
-- the person's push switches. Rows that exist before this runs are marked as
-- already pushed so nobody gets a burst of old news.
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS pushed_at timestamptz;
UPDATE public.notifications SET pushed_at = now() WHERE pushed_at IS NULL;
CREATE INDEX IF NOT EXISTS notifications_unpushed_idx
  ON public.notifications (created_at) WHERE pushed_at IS NULL;

-- Every two minutes, with the same service key the other notification jobs use.
-- Only a notice (never an error) when the key is missing, so later migrations still run.
DO $$
DECLARE
  v_service_key text;
  v_base text := 'https://wkhdtaxhbsfuwvyofesz.supabase.co/functions/v1/';
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    RAISE NOTICE 'pg_cron not installed; send-notification-push not scheduled';
    RETURN;
  END IF;
  SELECT decrypted_secret INTO v_service_key
  FROM vault.decrypted_secrets WHERE name = 'email_queue_service_role_key' LIMIT 1;
  IF v_service_key IS NULL THEN
    RAISE NOTICE 'email_queue_service_role_key vault secret not found; send-notification-push not scheduled';
    RETURN;
  END IF;
  PERFORM cron.unschedule('send-notification-push-every-2-min')
  WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'send-notification-push-every-2-min');
  PERFORM cron.schedule('send-notification-push-every-2-min', '*/2 * * * *',
    format($q$SELECT net.http_post(url:='%ssend-notification-push', headers:='%s'::jsonb, body:='{}'::jsonb);$q$,
      v_base, format('{"Content-Type":"application/json","Authorization":"Bearer %s"}', v_service_key)));
END $$;
