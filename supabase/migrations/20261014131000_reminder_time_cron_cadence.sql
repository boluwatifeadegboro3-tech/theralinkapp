-- send-wellbeing-reminders and send-daily-quote now gate delivery on each
-- user's own profiles.reminder_time (an exact HH:MM, not a fixed UTC hour
-- shared by everyone) via inReminderWindow()'s 5-minute bucket match. A
-- cron that only fires once an hour (or once a day) can miss most users'
-- chosen minute entirely, so both jobs move to a 5-minute cadence —
-- matching the precedent already set by circle-prestart-reminder-every-
-- minute for timing-sensitive delivery. Each run is cheap (candidates are
-- pre-filtered before any per-user work), and inReminderWindow's bucket
-- match means a user is only ever actually due on one tick per day.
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
    RAISE NOTICE 'email_queue_service_role_key vault secret still not found; the Daily Check-in Reminder, Weekly Progress Summary, and Daily Inspirational Quote crons were not rescheduled.';
    RETURN;
  END IF;

  v_headers := format('{"Content-Type":"application/json","Authorization":"Bearer %s"}', v_service_key);

  PERFORM cron.unschedule('send-wellbeing-reminders-hourly')
  WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'send-wellbeing-reminders-hourly');
  PERFORM cron.schedule('send-wellbeing-reminders-every-5-min', '*/5 * * * *',
    format($q$SELECT net.http_post(url:='%ssend-wellbeing-reminders', headers:='%s'::jsonb, body:='{}'::jsonb);$q$, v_base, v_headers));

  PERFORM cron.unschedule('send-daily-quotes')
  WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'send-daily-quotes');
  PERFORM cron.schedule('send-daily-quotes-every-5-min', '*/5 * * * *',
    format($q$SELECT net.http_post(url:='%ssend-daily-quote', headers:='%s'::jsonb, body:='{}'::jsonb);$q$, v_base, v_headers));
END $$;
