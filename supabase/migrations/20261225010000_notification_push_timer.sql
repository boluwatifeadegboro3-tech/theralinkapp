-- Turns on the timer that sends new notifications to phones, every two minutes.
-- 20261224130000_notification_push.sql looked for a vault key this project does
-- not have, so its timer was never created. This one proves itself the way the
-- reminder timers do: the server-owned scheduler token, read each time it runs.
-- The key below is the public one that already ships in the app.
-- Safe to run more than once.
SELECT cron.unschedule(jobid) FROM cron.job WHERE jobname = 'send-notification-push-every-2-min';
SELECT cron.schedule('send-notification-push-every-2-min', '*/2 * * * *', $job$
SELECT net.http_post(
  url := 'https://wkhdtaxhbsfuwvyofesz.supabase.co/functions/v1/send-notification-push',
  headers := jsonb_build_object(
    'Content-Type', 'application/json',
    'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndraGR0YXhoYnNmdXd2eW9mZXN6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY3ODA3MjMsImV4cCI6MjA4MjM1NjcyM30.q7cXDIcqnd9SB34VZ8J2z6ZvOT32GcGtzAzR42Qn1fk',
    'x-scheduler-token', (SELECT token FROM private.scheduler_token LIMIT 1)
  ),
  body := '{}'::jsonb
);
$job$);
