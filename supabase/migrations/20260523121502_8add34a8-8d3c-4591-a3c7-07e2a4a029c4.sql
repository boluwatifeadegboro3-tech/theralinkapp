DO $$
DECLARE
  v_service_key text := 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndraGR0YXhoYnNmdXd2eW9mZXN6Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2Njc4MDcyMywiZXhwIjoyMDgyMzU2NzIzfQ.1dMcQrW8ns-MzHceJJKoJngxg2XJvEawucA29GuuXZE';
  v_base text := 'https://wkhdtaxhbsfuwvyofesz.supabase.co/functions/v1/';
  v_headers text;
BEGIN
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