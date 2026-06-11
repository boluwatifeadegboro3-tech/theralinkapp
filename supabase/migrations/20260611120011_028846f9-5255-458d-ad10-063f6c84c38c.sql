
-- 1. Profile moderation columns
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS is_banned boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS suspended_until timestamptz,
  ADD COLUMN IF NOT EXISTS moderation_reason text,
  ADD COLUMN IF NOT EXISTS moderation_updated_at timestamptz,
  ADD COLUMN IF NOT EXISTS moderation_updated_by uuid;

-- 2. Admin-only RPC to set moderation state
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

  INSERT INTO public.audit_logs (actor_id, action, target_type, target_id, metadata)
  VALUES (
    auth.uid(),
    'user_moderation_' || p_action,
    'profile',
    p_user_id,
    jsonb_build_object(
      'duration_hours', p_duration_hours,
      'reason', p_reason
    )
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_set_user_moderation(uuid, text, integer, text) TO authenticated;

-- 3. Lightweight RPC each client can call to know its own moderation state
CREATE OR REPLACE FUNCTION public.current_user_moderation_state()
RETURNS TABLE(is_banned boolean, suspended_until timestamptz, moderation_reason text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT is_banned, suspended_until, moderation_reason
    FROM public.profiles
   WHERE id = auth.uid();
$$;

GRANT EXECUTE ON FUNCTION public.current_user_moderation_state() TO authenticated;

-- 4. Make sure realtime is enabled on the tables the dashboard cares about
DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'therapist_clients',
    'session_requests',
    'therapist_assignments',
    'therapist_session_notes',
    'risk_flags',
    'check_ins',
    'therapist_client_messages'
  ] LOOP
    BEGIN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', t);
    EXCEPTION
      WHEN duplicate_object THEN NULL;
      WHEN OTHERS THEN NULL;
    END;
  END LOOP;
END;
$$;
