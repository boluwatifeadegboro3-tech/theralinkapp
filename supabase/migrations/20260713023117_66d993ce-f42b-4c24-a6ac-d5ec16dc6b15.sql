
-- 1) agenda_templates: restrict SELECT to staff (moderator/therapist/admin)
DROP POLICY IF EXISTS "Everyone can view agenda templates" ON public.agenda_templates;
CREATE POLICY "Staff can view agenda templates"
ON public.agenda_templates
FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin'::app_role)
  OR public.has_role(auth.uid(), 'therapist'::app_role)
  OR public.has_role(auth.uid(), 'moderator'::app_role)
);

-- 2) is_verified_therapist: rely ONLY on user_roles (admin-assigned)
CREATE OR REPLACE FUNCTION public.is_verified_therapist(_uid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _uid
      AND role IN ('therapist'::app_role, 'admin'::app_role)
  );
$function$;

-- Prevent users from self-elevating therapist_verified on their own profile
CREATE OR REPLACE FUNCTION public.prevent_self_therapist_verification()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.therapist_verified IS DISTINCT FROM OLD.therapist_verified
     AND NOT public.has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'Only admins can change therapist_verified';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_guard_therapist_verified ON public.profiles;
CREATE TRIGGER profiles_guard_therapist_verified
BEFORE UPDATE OF therapist_verified ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.prevent_self_therapist_verification();

-- 3) therapist_client_video_sessions: require active relationship for client-facing policies
DROP POLICY IF EXISTS "Clients can view video sessions with their therapist" ON public.therapist_client_video_sessions;
CREATE POLICY "Clients can view video sessions with their therapist"
ON public.therapist_client_video_sessions
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.id = therapist_client_video_sessions.therapist_client_id
      AND tc.client_user_id = auth.uid()
      AND tc.status = 'active'
  )
);

DROP POLICY IF EXISTS "Clients can update video sessions with their therapist" ON public.therapist_client_video_sessions;
CREATE POLICY "Clients can update video sessions with their therapist"
ON public.therapist_client_video_sessions
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.id = therapist_client_video_sessions.therapist_client_id
      AND tc.client_user_id = auth.uid()
      AND tc.status = 'active'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.id = therapist_client_video_sessions.therapist_client_id
      AND tc.client_user_id = auth.uid()
      AND tc.status = 'active'
  )
);
