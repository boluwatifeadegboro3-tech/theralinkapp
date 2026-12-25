-- Removes the morning, midday and night nudge timers. The nudges are off for
-- everyone and no screen turns them on. Safe to run more than once.
SELECT cron.unschedule(jobid) FROM cron.job
WHERE jobname IN ('wellness-nudge-morning', 'wellness-nudge-midday', 'wellness-nudge-night');

-- What is running now: 16 timers, none called wellness-nudge.
SELECT jobname, schedule FROM cron.job ORDER BY jobname;
