
REVOKE SELECT (reviewer_user_id) ON public.therapist_reviews FROM authenticated;
-- Service role retains full access via earlier GRANT ALL
GRANT SELECT (reviewer_user_id) ON public.therapist_reviews TO service_role;
