-- Therapists never see a client's mood, stress, sleep or energy ratings.
-- Until now a therapist could still select those columns straight from
-- check_ins on shared rows. This removes that door: therapists read shared
-- check-ins only through a view that has no rating columns.

-- 1. A safe check used by policies on child tables (runs as owner, so it
--    does not depend on the therapist being able to read check_ins).
CREATE OR REPLACE FUNCTION public.therapist_can_view_check_in(_check_in_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.check_ins c
    WHERE c.id = _check_in_id
      AND c.is_shared_with_therapist = true
      AND public.therapist_can_view_client(auth.uid(), c.user_id)
  );
$$;
REVOKE ALL ON FUNCTION public.therapist_can_view_check_in(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.therapist_can_view_check_in(uuid) TO authenticated;

-- 2. Themes stay visible to the therapist on shared check-ins.
DROP POLICY IF EXISTS "Therapists view connected client themes" ON public.check_in_themes;
CREATE POLICY "Therapists view connected client themes"
ON public.check_in_themes
FOR SELECT
USING (public.therapist_can_view_check_in(check_in_id));

-- 3. Dimensions are ratings (sleep, energy and so on): therapists lose access.
DROP POLICY IF EXISTS "Therapists can view shared check-in dimensions" ON public.check_in_dimensions;

-- 4. No more direct therapist reads of check_ins.
DROP POLICY IF EXISTS "Therapists can view connected client check-ins" ON public.check_ins;

-- 5. Words-only view of shared check-ins for the therapist.
DROP VIEW IF EXISTS public.therapist_shared_check_ins;
CREATE VIEW public.therapist_shared_check_ins
WITH (security_barrier = true)
AS
SELECT
  c.id,
  c.user_id,
  c.created_at,
  c.entry_type,
  c.mode,
  c.moment_type,
  c.title,
  c.feeling_tags,
  c.mood_words,
  c.mood_word_custom,
  c.trigger_text,
  c.trigger_tags,
  c.reflection_text,
  c.free_text,
  c.one_sentence,
  c.opening_question,
  c.opening_answer,
  c.prompt_response,
  c.helped_response,
  c.reflection
FROM public.check_ins c
WHERE c.is_shared_with_therapist = true
  AND public.therapist_can_view_client(auth.uid(), c.user_id);

REVOKE ALL ON public.therapist_shared_check_ins FROM PUBLIC, anon;
GRANT SELECT ON public.therapist_shared_check_ins TO authenticated;

COMMENT ON VIEW public.therapist_shared_check_ins IS
  'Shared check-ins for the connected therapist: words and feeling words only, never ratings.';
