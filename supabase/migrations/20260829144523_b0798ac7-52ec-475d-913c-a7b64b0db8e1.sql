DO $$
DECLARE
  existing_cmd text;
  new_cmd text;
BEGIN
  SELECT command INTO existing_cmd FROM cron.job WHERE jobname = 'send-checkin-reminder-daily' LIMIT 1;
  IF existing_cmd IS NULL THEN
    RAISE NOTICE 'reference job not found; skipping';
    RETURN;
  END IF;

  new_cmd := replace(existing_cmd, '/send-checkin-reminder', '/send-wellbeing-reminders');

  PERFORM cron.unschedule('send-wellbeing-reminders-hourly')
  WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'send-wellbeing-reminders-hourly');

  PERFORM cron.schedule('send-wellbeing-reminders-hourly', '10 * * * *', new_cmd);
END $$;