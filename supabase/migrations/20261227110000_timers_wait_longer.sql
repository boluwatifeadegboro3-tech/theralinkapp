-- Timers that call our functions gave up after 5 seconds, sometimes before the
-- call had even left the database. This gives each of them 60 seconds, like the
-- timers repaired in 20261226120000. Nothing else about them changes.
-- Safe to run more than once.
SELECT cron.alter_job(jobid, command := regexp_replace(
  command,
  $re$body\s*:=\s*'{}'::jsonb$re$,
  $new$body := '{}'::jsonb, timeout_milliseconds := 60000$new$))
FROM cron.job
WHERE command ILIKE '%net.http_post%'
  AND command NOT ILIKE '%timeout_milliseconds%';

-- Every row should say true.
SELECT jobname, command ILIKE '%timeout_milliseconds%' AS waits_long_enough
FROM cron.job
WHERE command ILIKE '%net.http_post%'
ORDER BY jobname;
