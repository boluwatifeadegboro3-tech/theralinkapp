-- Tighten therapist_reviews SELECT policy: only reviewer, the therapist being reviewed, and admins can see full rows (including reviewer_user_id).
-- Public aggregate ratings and public review listings are exposed via SECURITY DEFINER RPCs (get_therapist_reviews_public, get_therapist_ratings_aggregate).

DROP POLICY IF EXISTS "Anyone authenticated can view review ratings" ON public.therapist_reviews;

CREATE POLICY "Reviewers, reviewed therapist, and admins can view reviews"
ON public.therapist_reviews
FOR SELECT
TO authenticated
USING (
  auth.uid() = reviewer_user_id
  OR auth.uid() = therapist_user_id
  OR public.has_role(auth.uid(), 'admin'::app_role)
);

-- Aggregate ratings RPC for marketplace listings (no reviewer identity leaked).
CREATE OR REPLACE FUNCTION public.get_therapist_ratings_aggregate(p_therapist_ids uuid[])
RETURNS TABLE (
  therapist_user_id uuid,
  avg_rating numeric,
  review_count bigint
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    r.therapist_user_id,
    ROUND(AVG(r.rating)::numeric, 2) AS avg_rating,
    COUNT(*)::bigint AS review_count
  FROM public.therapist_reviews r
  WHERE r.therapist_user_id = ANY(p_therapist_ids)
  GROUP BY r.therapist_user_id;
$$;

GRANT EXECUTE ON FUNCTION public.get_therapist_ratings_aggregate(uuid[]) TO authenticated, anon;