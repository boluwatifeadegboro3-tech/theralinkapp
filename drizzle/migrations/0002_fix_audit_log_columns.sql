CREATE OR REPLACE FUNCTION public.admin_set_user_role(p_user_id uuid, p_role app_role)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $f$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'forbidden'; END IF;
  DELETE FROM public.user_roles WHERE user_id = p_user_id AND role <> p_role;
  INSERT INTO public.user_roles (user_id, role) VALUES (p_user_id, p_role) ON CONFLICT (user_id, role) DO NOTHING;
  INSERT INTO public.audit_logs (table_name, operation, record_id, user_id, details)
  VALUES ('user_roles', 'SET_ROLE', p_user_id, auth.uid(), jsonb_build_object('role', p_role));
END;
$f$;

CREATE OR REPLACE FUNCTION public.admin_set_user_moderation(p_user_id uuid, p_action text, p_duration_hours integer DEFAULT NULL::integer, p_reason text DEFAULT NULL::text)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $f$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'forbidden'; END IF;
  IF p_action = 'ban' THEN
    UPDATE public.profiles SET is_banned = true, suspended_until = NULL, moderation_reason = p_reason, moderation_updated_at = now(), moderation_updated_by = auth.uid() WHERE id = p_user_id;
  ELSIF p_action = 'suspend' THEN
    UPDATE public.profiles SET is_banned = false, suspended_until = now() + make_interval(hours => COALESCE(p_duration_hours, 24)), moderation_reason = p_reason, moderation_updated_at = now(), moderation_updated_by = auth.uid() WHERE id = p_user_id;
  ELSIF p_action = 'reinstate' THEN
    UPDATE public.profiles SET is_banned = false, suspended_until = NULL, moderation_reason = NULL, moderation_updated_at = now(), moderation_updated_by = auth.uid() WHERE id = p_user_id;
  ELSE RAISE EXCEPTION 'invalid_action'; END IF;
  INSERT INTO public.audit_logs (table_name, operation, record_id, user_id, details)
  VALUES ('profiles', 'MODERATION_' || upper(p_action), p_user_id, auth.uid(), jsonb_build_object('duration_hours', p_duration_hours, 'reason', p_reason));
END;
$f$;

CREATE OR REPLACE FUNCTION public.moderator_add_strike(p_user_id uuid)
 RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $f$
DECLARE v_count integer;
BEGIN
  IF NOT public.has_role(auth.uid(), 'moderator') AND NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'forbidden'; END IF;
  UPDATE public.profiles SET strikes_count = COALESCE(strikes_count, 0) + 1 WHERE id = p_user_id RETURNING strikes_count INTO v_count;
  IF v_count IS NULL THEN RAISE EXCEPTION 'user_not_found'; END IF;
  INSERT INTO public.audit_logs (table_name, operation, record_id, user_id, details)
  VALUES ('profiles', 'ADD_STRIKE', p_user_id, auth.uid(), jsonb_build_object('strikes_count', v_count));
  RETURN v_count;
END;
$f$;