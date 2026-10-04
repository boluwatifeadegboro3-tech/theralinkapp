-- Four SECURITY DEFINER functions insert into public.audit_logs using a
-- column set that does not exist on the table (actor_id/action/target_type/
-- target_id/metadata, or actor_user_id/action/target_user_id/metadata). The
-- real schema (20260105154219_...sql) is
-- (table_name, operation, record_id, user_id, details, accessed_at). Because
-- the broken INSERT lives in the same transaction as each function's actual
-- work, every call to these four functions currently errors and rolls back
-- entirely — this is not just a missing audit trail, admin/moderator actions
-- that use them are broken today. Re-create each function unchanged except
-- for the INSERT, remapping actor->user_id, action->operation,
-- target->record_id, metadata->details, and table_name set to the table the
-- function actually modifies.

CREATE OR REPLACE FUNCTION public.admin_set_user_moderation(
  p_user_id uuid,
  p_action text,                -- 'ban' | 'suspend' | 'reinstate'
  p_duration_hours integer DEFAULT NULL,
  p_reason text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  IF p_action = 'ban' THEN
    UPDATE public.profiles
       SET is_banned = true,
           suspended_until = NULL,
           moderation_reason = p_reason,
           moderation_updated_at = now(),
           moderation_updated_by = auth.uid()
     WHERE id = p_user_id;
  ELSIF p_action = 'suspend' THEN
    UPDATE public.profiles
       SET is_banned = false,
           suspended_until = now() + make_interval(hours => COALESCE(p_duration_hours, 24)),
           moderation_reason = p_reason,
           moderation_updated_at = now(),
           moderation_updated_by = auth.uid()
     WHERE id = p_user_id;
  ELSIF p_action = 'reinstate' THEN
    UPDATE public.profiles
       SET is_banned = false,
           suspended_until = NULL,
           moderation_reason = NULL,
           moderation_updated_at = now(),
           moderation_updated_by = auth.uid()
     WHERE id = p_user_id;
  ELSE
    RAISE EXCEPTION 'invalid_action';
  END IF;

  INSERT INTO public.audit_logs (table_name, operation, record_id, user_id, details)
  VALUES (
    'profiles',
    'user_moderation_' || p_action,
    p_user_id,
    auth.uid(),
    jsonb_build_object(
      'duration_hours', p_duration_hours,
      'reason', p_reason
    )
  );
END;
$$;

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

  INSERT INTO public.audit_logs (table_name, operation, record_id, user_id, details)
  VALUES (
    'profiles',
    'profile_changes_' || _decision,
    _user_id,
    auth.uid(),
    jsonb_build_object('rejection_reason', _rejection_reason)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_set_user_role(p_user_id uuid, p_role app_role)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  DELETE FROM public.user_roles WHERE user_id = p_user_id AND role <> p_role;
  INSERT INTO public.user_roles (user_id, role)
  VALUES (p_user_id, p_role)
  ON CONFLICT (user_id, role) DO NOTHING;

  INSERT INTO public.audit_logs (table_name, operation, record_id, user_id, details)
  VALUES ('user_roles', 'user_role_set', p_user_id, auth.uid(), jsonb_build_object('role', p_role));
END;
$$;

CREATE OR REPLACE FUNCTION public.moderator_add_strike(p_user_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_count integer;
BEGIN
  IF NOT public.has_role(auth.uid(), 'moderator') AND NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  UPDATE public.profiles
     SET strikes_count = COALESCE(strikes_count, 0) + 1
   WHERE id = p_user_id
  RETURNING strikes_count INTO v_count;

  IF v_count IS NULL THEN RAISE EXCEPTION 'user_not_found'; END IF;

  INSERT INTO public.audit_logs (table_name, operation, record_id, user_id, details)
  VALUES ('profiles', 'moderator_add_strike', p_user_id, auth.uid(), jsonb_build_object('strikes_count', v_count));

  RETURN v_count;
END;
$$;
