-- Calendar link for therapists. This was only in drizzle/migrations (never applied
-- automatically), so the live database is missing it. Safe to run more than once.
CREATE TABLE IF NOT EXISTS public.therapist_calendar_feeds (
  therapist_user_id uuid PRIMARY KEY,
  token text NOT NULL UNIQUE DEFAULT encode(extensions.gen_random_bytes(32), 'hex'),
  created_at timestamptz NOT NULL DEFAULT now(),
  rotated_at timestamptz
);

GRANT ALL ON public.therapist_calendar_feeds TO service_role;

ALTER TABLE public.therapist_calendar_feeds ENABLE ROW LEVEL SECURITY;

COMMENT ON TABLE public.therapist_calendar_feeds IS
  'Secret key for a therapist''s read-only calendar subscription. No direct client access: use the calendar feed token functions.';

CREATE OR REPLACE FUNCTION public.get_calendar_feed_token()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT f.token
  FROM public.therapist_calendar_feeds f
  WHERE f.therapist_user_id = auth.uid()
    AND public.has_role(auth.uid(), 'therapist'::public.app_role)
$$;

CREATE OR REPLACE FUNCTION public.issue_calendar_feed_token(p_rotate boolean DEFAULT false)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_token text;
BEGIN
  IF v_uid IS NULL OR NOT public.has_role(v_uid, 'therapist'::public.app_role) THEN
    RAISE EXCEPTION 'Only therapists can create a calendar link' USING ERRCODE = '42501';
  END IF;

  IF p_rotate THEN
    INSERT INTO public.therapist_calendar_feeds (therapist_user_id)
    VALUES (v_uid)
    ON CONFLICT (therapist_user_id) DO UPDATE
      SET token = encode(extensions.gen_random_bytes(32), 'hex'),
          rotated_at = now()
    RETURNING token INTO v_token;
  ELSE
    INSERT INTO public.therapist_calendar_feeds (therapist_user_id)
    VALUES (v_uid)
    ON CONFLICT (therapist_user_id) DO NOTHING;
    SELECT token INTO v_token FROM public.therapist_calendar_feeds WHERE therapist_user_id = v_uid;
  END IF;

  RETURN v_token;
END;
$$;

CREATE OR REPLACE FUNCTION public.revoke_calendar_feed_token()
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  DELETE FROM public.therapist_calendar_feeds WHERE therapist_user_id = auth.uid()
$$;

REVOKE EXECUTE ON FUNCTION public.get_calendar_feed_token() FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.issue_calendar_feed_token(boolean) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.revoke_calendar_feed_token() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.get_calendar_feed_token() TO authenticated;
GRANT EXECUTE ON FUNCTION public.issue_calendar_feed_token(boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.revoke_calendar_feed_token() TO authenticated;