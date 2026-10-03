ALTER TABLE public.focus_recommendations ADD COLUMN IF NOT EXISTS language text NOT NULL DEFAULT 'en';

CREATE TABLE IF NOT EXISTS public.rate_limit (key text NOT NULL, window_start timestamptz NOT NULL, count integer NOT NULL DEFAULT 0, PRIMARY KEY (key, window_start));
GRANT ALL ON public.rate_limit TO service_role;
ALTER TABLE public.rate_limit ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.increment_rate_limit(p_key text, p_window_start timestamptz)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_count integer;
BEGIN
  INSERT INTO public.rate_limit (key, window_start, count) VALUES (p_key, p_window_start, 1)
  ON CONFLICT (key, window_start) DO UPDATE SET count = public.rate_limit.count + 1
  RETURNING count INTO v_count;
  RETURN v_count;
END; $$;
REVOKE EXECUTE ON FUNCTION public.increment_rate_limit(text, timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_rate_limit(text, timestamptz) TO service_role;
NOTIFY pgrst, 'reload schema';