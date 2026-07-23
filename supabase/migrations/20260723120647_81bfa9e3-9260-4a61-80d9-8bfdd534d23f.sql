
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS public_bio_pending text,
  ADD COLUMN IF NOT EXISTS public_photo_url_pending text,
  ADD COLUMN IF NOT EXISTS public_focus_areas_pending text[],
  ADD COLUMN IF NOT EXISTS public_fee_amount_pending numeric,
  ADD COLUMN IF NOT EXISTS intro_video_url_pending text,
  ADD COLUMN IF NOT EXISTS profile_banner_url_pending text,
  ADD COLUMN IF NOT EXISTS welcome_message_pending text,
  ADD COLUMN IF NOT EXISTS treatment_philosophy_pending text,
  ADD COLUMN IF NOT EXISTS cultural_expertise_pending text[],
  ADD COLUMN IF NOT EXISTS public_availability_pending text[],
  ADD COLUMN IF NOT EXISTS profile_changes_rejection_reason text,
  ADD COLUMN IF NOT EXISTS profile_changes_reviewed_at timestamptz;

CREATE OR REPLACE FUNCTION public.apply_profile_changes(
  _user_id uuid,
  _decision text,
  _rejection_reason text DEFAULT NULL
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'not authorized';
  END IF;

  IF _decision NOT IN ('approve', 'reject') THEN
    RAISE EXCEPTION 'invalid decision';
  END IF;

  IF _decision = 'approve' THEN
    UPDATE public.profiles SET
      public_bio              = COALESCE(public_bio_pending, public_bio),
      public_photo_url        = COALESCE(public_photo_url_pending, public_photo_url),
      public_focus_areas      = COALESCE(public_focus_areas_pending, public_focus_areas),
      public_fee_amount       = COALESCE(public_fee_amount_pending, public_fee_amount),
      intro_video_url         = COALESCE(intro_video_url_pending, intro_video_url),
      profile_banner_url      = COALESCE(profile_banner_url_pending, profile_banner_url),
      welcome_message         = COALESCE(welcome_message_pending, welcome_message),
      treatment_philosophy    = COALESCE(treatment_philosophy_pending, treatment_philosophy),
      cultural_expertise      = COALESCE(cultural_expertise_pending, cultural_expertise),
      public_availability     = COALESCE(public_availability_pending, public_availability),
      public_bio_pending = NULL,
      public_photo_url_pending = NULL,
      public_focus_areas_pending = NULL,
      public_fee_amount_pending = NULL,
      intro_video_url_pending = NULL,
      profile_banner_url_pending = NULL,
      welcome_message_pending = NULL,
      treatment_philosophy_pending = NULL,
      cultural_expertise_pending = NULL,
      public_availability_pending = NULL,
      profile_changes_rejection_reason = NULL,
      profile_changes_reviewed_at = now()
    WHERE id = _user_id;
  ELSE
    UPDATE public.profiles SET
      public_bio_pending = NULL,
      public_photo_url_pending = NULL,
      public_focus_areas_pending = NULL,
      public_fee_amount_pending = NULL,
      intro_video_url_pending = NULL,
      profile_banner_url_pending = NULL,
      welcome_message_pending = NULL,
      treatment_philosophy_pending = NULL,
      cultural_expertise_pending = NULL,
      public_availability_pending = NULL,
      profile_changes_rejection_reason = _rejection_reason,
      profile_changes_reviewed_at = now()
    WHERE id = _user_id;
  END IF;

  INSERT INTO public.audit_logs (actor_user_id, action, target_user_id, metadata)
  VALUES (
    auth.uid(),
    'profile_changes_' || _decision,
    _user_id,
    jsonb_build_object('rejection_reason', _rejection_reason)
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.apply_profile_changes(uuid, text, text) TO authenticated;
