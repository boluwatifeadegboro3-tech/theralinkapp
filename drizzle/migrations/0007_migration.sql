-- Server-owned scheduler token: replaces the public key as proof a call came from our own scheduler.
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;

CREATE TABLE IF NOT EXISTS private.scheduler_token (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  token text NOT NULL DEFAULT encode(extensions.gen_random_bytes(32), 'hex')
);
REVOKE ALL ON private.scheduler_token FROM PUBLIC, anon, authenticated;
INSERT INTO private.scheduler_token (id) VALUES (true) ON CONFLICT DO NOTHING;

CREATE OR REPLACE FUNCTION public.verify_scheduler_token(_token text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = private, public
AS $$
  SELECT _token IS NOT NULL AND length(_token) > 0
     AND EXISTS (SELECT 1 FROM private.scheduler_token WHERE token = _token);
$$;
REVOKE ALL ON FUNCTION public.verify_scheduler_token(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.verify_scheduler_token(text) TO service_role;

-- Cron jobs send the token.
DO $$
DECLARE j record;
BEGIN
  FOR j IN SELECT jobid, command FROM cron.job
    WHERE jobname IN ('send-notification-emails-sweep','send-wellbeing-reminders-every-5-min','send-daily-quotes-every-5-min')
      AND command NOT ILIKE '%x-scheduler-token%'
  LOOP
    PERFORM cron.alter_job(j.jobid, command := regexp_replace(
      j.command,
      '''::jsonb,(\s*)body',
      '''::jsonb || jsonb_build_object(''x-scheduler-token'', (SELECT token FROM private.scheduler_token LIMIT 1)),\1body'
    ));
  END LOOP;
END $$;

-- Notification trigger sends the token too.
DO $$
DECLARE d text;
BEGIN
  SELECT pg_get_functiondef('public.email_new_notification()'::regprocedure) INTO d;
  IF d NOT ILIKE '%x-scheduler-token%' THEN
    d := replace(d,
      $r$'Authorization','Bearer '||k)$r$,
      $r$'Authorization','Bearer '||k,'x-scheduler-token',(SELECT token FROM private.scheduler_token LIMIT 1))$r$);
    d := replace(d, $r$SET search_path TO 'public'$r$, $r$SET search_path TO 'public', 'private'$r$);
    EXECUTE d;
  END IF;
END $$;

-- Founder reports: bind to the founder's account id, not just a matching email.
DO $$
DECLARE fn text; d text;
BEGIN
  FOREACH fn IN ARRAY ARRAY['founder_platform_analytics','founder_live_users'] LOOP
    SELECT pg_get_functiondef(p.oid) INTO d FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
      WHERE n.nspname='public' AND p.proname=fn LIMIT 1;
    IF d IS NOT NULL AND d NOT ILIKE '%c0891ece-e3ff-4ae9-80ba-9f3f557f6476%' THEN
      d := replace(d,
        $r$IF _email IS DISTINCT FROM 'boluwatifeadegboro3@gmail.com' THEN$r$,
        $r$IF auth.uid() IS DISTINCT FROM 'c0891ece-e3ff-4ae9-80ba-9f3f557f6476'::uuid OR _email IS DISTINCT FROM 'boluwatifeadegboro3@gmail.com' THEN$r$);
      EXECUTE d;
    END IF;
  END LOOP;
END $$;

-- AI chat usage: counts are server-incremented only; users can no longer lower them.
DROP POLICY IF EXISTS "Users can insert own usage" ON public.ai_chat_usage;
DROP POLICY IF EXISTS "Users can update own usage" ON public.ai_chat_usage;
REVOKE INSERT, UPDATE, DELETE ON public.ai_chat_usage FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.increment_ai_chat_usage()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE _uid uuid := auth.uid(); _today date := (now() AT TIME ZONE 'utc')::date; _count integer;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  UPDATE public.ai_chat_usage SET message_count = message_count + 1
    WHERE user_id = _uid AND date = _today RETURNING message_count INTO _count;
  IF _count IS NULL THEN
    INSERT INTO public.ai_chat_usage (user_id, date, message_count) VALUES (_uid, _today, 1);
    _count := 1;
  END IF;
  RETURN _count;
END $$;
REVOKE ALL ON FUNCTION public.increment_ai_chat_usage() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.increment_ai_chat_usage() TO authenticated;