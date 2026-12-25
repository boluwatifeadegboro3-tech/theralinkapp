-- Repairs the older timers people rely on and switches off the ones that
-- repeat another message, that nothing in the app shows, or whose function is
-- gone. Each repaired timer sends the server-owned scheduler token, read every
-- time it runs. The key below is the public one that already ships in the app.
-- Left alone: send-reengagement-emails-daily and the three wellness-nudge timers.
-- Safe to run more than once.

DO $do$
DECLARE
  t record;
BEGIN
  FOR t IN SELECT * FROM (VALUES
    ('circle-prestart-reminder-every-minute', '* * * * *',    'send-circle-session-prestart', '{}'),
    ('circle-session-reminder-daily',         '0 7 * * *',    'send-circle-session-reminder', '{}'),
    ('send-unread-message-emails',            '*/10 * * * *', 'send-unread-message-emails',   '{}'),
    ('therapist-lifecycle-emails-every-30min','*/30 * * * *', 'therapist-lifecycle-emails',   '{}'),
    ('therapist-weekly-review-sunday',        '0 8 * * 0',    'send-therapist-weekly-review', '{}'),
    ('update-intelligence-profile-nightly',   '0 3 * * *',    'update-intelligence-profile',  '{"all":true}'),
    ('enforce-retention-daily',               '0 3 * * *',    'enforce-retention',            '{}')
  ) AS v(job, runs, fn, body)
  LOOP
    PERFORM cron.unschedule(jobid) FROM cron.job WHERE jobname = t.job;
    PERFORM cron.schedule(t.job, t.runs, format($job$
SELECT net.http_post(
  url := 'https://wkhdtaxhbsfuwvyofesz.supabase.co/functions/v1/%s',
  headers := jsonb_build_object(
    'Content-Type', 'application/json',
    'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndraGR0YXhoYnNmdXd2eW9mZXN6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY3ODA3MjMsImV4cCI6MjA4MjM1NjcyM30.q7cXDIcqnd9SB34VZ8J2z6ZvOT32GcGtzAzR42Qn1fk',
    'x-scheduler-token', (SELECT token FROM private.scheduler_token LIMIT 1)
  ),
  body := %L::jsonb,
  timeout_milliseconds := 60000
);
$job$, t.fn, t.body));
  END LOOP;
END $do$;

SELECT cron.unschedule(jobid) FROM cron.job WHERE jobname IN (
  'send-daily-reminder-9am',               -- the check-in reminder already covers it
  'generate-weekly-recap-hourly',          -- "Your week in review" already covers it
  'evaluate-proactive-nudges-morning',
  'evaluate-proactive-nudges-midday',
  'evaluate-proactive-nudges-evening',
  'generate-proactive-insights-nightly',   -- nothing in the app shows these
  'thera-pulse-scheduler',                 -- on for everyone, with no way to turn it off
  'send-checkin-reminder-daily',           -- function no longer exists
  'generate-pre-session-digest-hourly'     -- function no longer exists
);

-- Old recaps hold a client's mood average. Therapists never see mood numbers,
-- and no screen reads this; clients still read their own.
DROP POLICY IF EXISTS "Therapist reads recaps for connected clients" ON public.weekly_recaps;

-- What is running now.
SELECT jobname, schedule, command ILIKE '%x-scheduler-token%' AS sends_new_proof
FROM cron.job ORDER BY jobname;
