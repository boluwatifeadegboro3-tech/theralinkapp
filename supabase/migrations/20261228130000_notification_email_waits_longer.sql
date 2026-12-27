-- The rule that emails a new notification straight away gave up after 5 seconds,
-- so some emails waited for the hourly sweep. It now waits 60 seconds, like the
-- timers. Nothing else about it changes. Safe to run more than once.
DO $do$
DECLARE d text;
BEGIN
  SELECT pg_get_functiondef('public.email_new_notification()'::regprocedure) INTO d;
  IF d ILIKE '%timeout_milliseconds%' THEN RETURN; END IF;
  -- Only when its settings are written by name, so a wrong guess can never
  -- stop notifications from being saved.
  IF d !~ 'http_post\(\s*url\s*(:=|=>)' THEN
    RAISE EXCEPTION 'email_new_notification is written differently than expected. Nothing was changed.';
  END IF;
  EXECUTE regexp_replace(d, 'http_post\(\s*url\s*(:=|=>)', 'http_post(timeout_milliseconds := 60000, url \1', 'g');
END $do$;

-- Should say true.
SELECT prosrc ILIKE '%timeout_milliseconds%' AS waits_long_enough
FROM pg_proc WHERE oid = 'public.email_new_notification()'::regprocedure;
