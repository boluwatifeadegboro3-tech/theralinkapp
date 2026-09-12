-- The rate limiter previously did a SELECT to read the current count, then a
-- separate UPSERT to write count+1 — two round trips with no locking, so
-- concurrent requests within the same window could all read the same stale
-- count before any write landed, letting a burst blow past the configured
-- max. This function does the read-and-increment as one atomic statement:
-- INSERT .. ON CONFLICT DO UPDATE takes a row lock, so concurrent callers
-- serialize on it and each sees the other's increment.
CREATE OR REPLACE FUNCTION public.increment_rate_limit(
  p_key text,
  p_window_start timestamptz
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count integer;
BEGIN
  INSERT INTO public.rate_limit (key, window_start, count)
  VALUES (p_key, p_window_start, 1)
  ON CONFLICT (key, window_start)
  DO UPDATE SET count = public.rate_limit.count + 1
  RETURNING count INTO v_count;

  RETURN v_count;
END;
$$;

-- Service-role only, matching the table's existing "no client policies" posture.
REVOKE EXECUTE ON FUNCTION public.increment_rate_limit(text, timestamptz) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.increment_rate_limit(text, timestamptz) TO service_role;
