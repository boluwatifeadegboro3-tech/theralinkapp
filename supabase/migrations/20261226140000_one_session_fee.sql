-- One session fee per therapist. The profile page now shows the same saved fee
-- that clients pay when they book, instead of a second price kept on the profile.
-- Safe to run more than once.
CREATE OR REPLACE FUNCTION public.get_public_session_fee(p_therapist_id uuid)
RETURNS TABLE(amount numeric, currency text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT f.amount::numeric, f.currency::text
  FROM public.therapist_session_fees f
  JOIN public.profiles p ON p.id = f.therapist_id
  WHERE f.therapist_id = p_therapist_id
    AND (
      p.discoverable = true
      OR f.therapist_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM public.therapist_clients tc
        WHERE tc.therapist_user_id = f.therapist_id AND tc.client_user_id = auth.uid() AND tc.status = 'active'
      )
    );
$$;
REVOKE EXECUTE ON FUNCTION public.get_public_session_fee(uuid) FROM public;
GRANT EXECUTE ON FUNCTION public.get_public_session_fee(uuid) TO anon, authenticated;

SELECT count(*) AS therapists_with_a_fee FROM public.therapist_session_fees;
