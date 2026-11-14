-- Keep only each person's most recently used track active.
WITH ranked AS (
  SELECT id, row_number() OVER (
    PARTITION BY user_id
    ORDER BY last_active_at DESC NULLS LAST, created_at DESC NULLS LAST, id
  ) AS rn
  FROM public.user_track_progress
  WHERE is_active
)
UPDATE public.user_track_progress p
SET is_active = false
FROM ranked r
WHERE p.id = r.id AND r.rn > 1;

CREATE OR REPLACE FUNCTION public.enforce_single_active_track()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.is_active THEN
    UPDATE public.user_track_progress
    SET is_active = false
    WHERE user_id = NEW.user_id
      AND id IS DISTINCT FROM NEW.id
      AND is_active;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.enforce_single_active_track() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS enforce_single_active_track ON public.user_track_progress;
CREATE TRIGGER enforce_single_active_track
BEFORE INSERT OR UPDATE OF is_active ON public.user_track_progress
FOR EACH ROW
EXECUTE FUNCTION public.enforce_single_active_track();

CREATE UNIQUE INDEX IF NOT EXISTS user_track_progress_one_active_per_user
ON public.user_track_progress (user_id)
WHERE is_active;