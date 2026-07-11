
-- 1. Reschedule cron jobs using Vault-stored service_role key (no hardcoded secret)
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
    RAISE EXCEPTION 'Vault secret email_queue_service_role_key not found. Store service_role key in vault before running this migration.';
  END IF;

  v_headers := format('{"Content-Type":"application/json","Authorization":"Bearer %s"}', v_service_key);

  PERFORM cron.unschedule('circle-prestart-reminder-every-minute');
  PERFORM cron.schedule('circle-prestart-reminder-every-minute', '* * * * *',
    format($q$SELECT net.http_post(url:='%ssend-circle-session-prestart', headers:='%s'::jsonb, body:='{}'::jsonb);$q$, v_base, v_headers));

  PERFORM cron.unschedule('circle-session-reminder-daily');
  PERFORM cron.schedule('circle-session-reminder-daily', '0 7 * * *',
    format($q$SELECT net.http_post(url:='%ssend-circle-session-reminder', headers:='%s'::jsonb, body:='{}'::jsonb);$q$, v_base, v_headers));

  PERFORM cron.unschedule('send-checkin-reminder-daily');
  PERFORM cron.schedule('send-checkin-reminder-daily', '0 9 * * *',
    format($q$SELECT net.http_post(url:='%ssend-checkin-reminder', headers:='%s'::jsonb, body:='{}'::jsonb);$q$, v_base, v_headers));

  PERFORM cron.unschedule('send-daily-quotes');
  PERFORM cron.schedule('send-daily-quotes', '0 8 * * *',
    format($q$SELECT net.http_post(url:='%ssend-daily-quote', headers:='%s'::jsonb, body:='{}'::jsonb);$q$, v_base, v_headers));

  PERFORM cron.unschedule('streak-reminder-daily');
  PERFORM cron.schedule('streak-reminder-daily', '0 20 * * *',
    format($q$SELECT net.http_post(url:='%ssend-streak-reminder', headers:='%s'::jsonb, body:='{}'::jsonb);$q$, v_base, v_headers));

  PERFORM cron.unschedule('therapist-weekly-review-sunday');
  PERFORM cron.schedule('therapist-weekly-review-sunday', '0 8 * * 0',
    format($q$SELECT net.http_post(url:='%ssend-therapist-weekly-review', headers:='%s'::jsonb, body:='{}'::jsonb);$q$, v_base, v_headers));

  PERFORM cron.unschedule('wellness-nudge-morning');
  PERFORM cron.schedule('wellness-nudge-morning', '0 8 * * *',
    format($q$SELECT net.http_post(url:='%ssend-wellness-nudge', headers:='%s'::jsonb, body:='{"type":"morning"}'::jsonb);$q$, v_base, v_headers));

  PERFORM cron.unschedule('wellness-nudge-midday');
  PERFORM cron.schedule('wellness-nudge-midday', '0 13 * * *',
    format($q$SELECT net.http_post(url:='%ssend-wellness-nudge', headers:='%s'::jsonb, body:='{"type":"midday"}'::jsonb);$q$, v_base, v_headers));

  PERFORM cron.unschedule('wellness-nudge-night');
  PERFORM cron.schedule('wellness-nudge-night', '30 21 * * *',
    format($q$SELECT net.http_post(url:='%ssend-wellness-nudge', headers:='%s'::jsonb, body:='{"type":"night"}'::jsonb);$q$, v_base, v_headers));
END $$;

-- 2. Scope moderator RLS policies to circles they are actually assigned to
DROP POLICY IF EXISTS "Moderators can manage circle members" ON public.circle_members;
CREATE POLICY "Moderators can manage assigned circle members"
  ON public.circle_members
  FOR ALL
  TO authenticated
  USING (
    has_role(auth.uid(), 'moderator'::app_role)
    AND public.is_assigned_circle_moderator(circle_id, auth.uid())
  )
  WITH CHECK (
    has_role(auth.uid(), 'moderator'::app_role)
    AND public.is_assigned_circle_moderator(circle_id, auth.uid())
  );

DROP POLICY IF EXISTS "Moderators can manage waitlist invites" ON public.circle_waitlist_invites;
CREATE POLICY "Moderators can manage assigned waitlist invites"
  ON public.circle_waitlist_invites
  FOR ALL
  TO authenticated
  USING (
    has_role(auth.uid(), 'moderator'::app_role)
    AND public.is_assigned_circle_moderator(circle_id, auth.uid())
  )
  WITH CHECK (
    has_role(auth.uid(), 'moderator'::app_role)
    AND public.is_assigned_circle_moderator(circle_id, auth.uid())
  );
