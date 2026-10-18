-- Exact-time reminders need a 5-minute cadence; change schedules in place.
SELECT cron.alter_job(jobid, schedule := '*/5 * * * *')
FROM cron.job
WHERE jobname IN ('send-wellbeing-reminders-hourly', 'send-daily-quotes');