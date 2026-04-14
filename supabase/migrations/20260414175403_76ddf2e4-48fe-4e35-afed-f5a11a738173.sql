
-- 1. Create external_clients table
CREATE TABLE public.external_clients (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  therapist_user_id UUID NOT NULL,
  display_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.external_clients ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Therapists can view own external clients"
  ON public.external_clients FOR SELECT
  USING (auth.uid() = therapist_user_id);

CREATE POLICY "Therapists can create own external clients"
  ON public.external_clients FOR INSERT
  WITH CHECK (auth.uid() = therapist_user_id);

CREATE POLICY "Therapists can update own external clients"
  ON public.external_clients FOR UPDATE
  USING (auth.uid() = therapist_user_id);

CREATE POLICY "Therapists can delete own external clients"
  ON public.external_clients FOR DELETE
  USING (auth.uid() = therapist_user_id);

-- 2. Alter therapist_clients: make client_user_id nullable, add external_client_id
ALTER TABLE public.therapist_clients
  ALTER COLUMN client_user_id DROP NOT NULL;

ALTER TABLE public.therapist_clients
  ADD COLUMN external_client_id UUID REFERENCES public.external_clients(id) ON DELETE CASCADE;

-- Add check constraint: exactly one must be set
ALTER TABLE public.therapist_clients
  ADD CONSTRAINT chk_client_type CHECK (
    (client_user_id IS NOT NULL AND external_client_id IS NULL)
    OR (client_user_id IS NULL AND external_client_id IS NOT NULL)
  );

-- 3. Update get_client_profile_for_therapist to handle external clients
CREATE OR REPLACE FUNCTION public.get_client_profile_for_therapist(p_therapist_id uuid, p_client_id uuid)
 RETURNS TABLE(id uuid, nickname text, energy_level text, intensity_level text, timezone text, support_goals text[], coping_patterns text[], country text)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  -- First try internal client
  IF EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.therapist_user_id = p_therapist_id
    AND tc.client_user_id = p_client_id
    AND tc.status IN ('active', 'pending')
  ) THEN
    INSERT INTO public.audit_logs (table_name, operation, record_id, user_id, details)
    VALUES (
      'profiles',
      'therapist_client_lookup',
      p_client_id,
      p_therapist_id,
      jsonb_build_object('access_type', 'therapist_client_profile_view')
    );

    RETURN QUERY
    SELECT 
      p.id,
      p.nickname,
      p.energy_level,
      p.intensity_level,
      p.timezone,
      p.support_goals,
      p.coping_patterns,
      p.country
    FROM public.profiles p
    WHERE p.id = p_client_id;
    RETURN;
  END IF;

  -- Try external client (p_client_id is the external_clients.id in this case)
  IF EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.therapist_user_id = p_therapist_id
    AND tc.external_client_id = p_client_id
    AND tc.status IN ('active', 'pending')
  ) THEN
    RETURN QUERY
    SELECT 
      ec.id,
      ec.display_name AS nickname,
      NULL::text AS energy_level,
      NULL::text AS intensity_level,
      NULL::text AS timezone,
      NULL::text[] AS support_goals,
      NULL::text[] AS coping_patterns,
      NULL::text AS country
    FROM public.external_clients ec
    WHERE ec.id = p_client_id;
    RETURN;
  END IF;

  -- No valid relationship found
  RETURN;
END;
$function$;

-- 4. Update get_therapist_client_count to include external clients
CREATE OR REPLACE FUNCTION public.get_therapist_client_count(p_therapist_id uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  RETURN (
    SELECT COUNT(*)::INTEGER
    FROM therapist_clients
    WHERE therapist_user_id = p_therapist_id
    AND status IN ('active', 'pending')
  );
END;
$function$;

-- 5. Create convert_external_to_internal RPC
CREATE OR REPLACE FUNCTION public.convert_external_to_internal(p_external_client_id uuid, p_user_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_therapist_id uuid;
  v_tc_id uuid;
BEGIN
  -- Get the therapist who owns this external client
  SELECT ec.therapist_user_id INTO v_therapist_id
  FROM external_clients ec
  WHERE ec.id = p_external_client_id;

  IF v_therapist_id IS NULL THEN
    RAISE EXCEPTION 'External client not found';
  END IF;

  -- Only the therapist or the client themselves can trigger conversion
  IF auth.uid() != v_therapist_id AND auth.uid() != p_user_id THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  -- Check no duplicate active connection exists
  IF EXISTS (
    SELECT 1 FROM therapist_clients
    WHERE therapist_user_id = v_therapist_id
    AND client_user_id = p_user_id
    AND status = 'active'
  ) THEN
    -- Already connected, just clean up external record
    DELETE FROM therapist_clients WHERE external_client_id = p_external_client_id;
    DELETE FROM external_clients WHERE id = p_external_client_id;
    RETURN;
  END IF;

  -- Convert: set client_user_id, clear external_client_id
  UPDATE therapist_clients
  SET client_user_id = p_user_id,
      external_client_id = NULL,
      connected_at = now()
  WHERE external_client_id = p_external_client_id
  AND therapist_user_id = v_therapist_id;

  -- Remove external client record
  DELETE FROM external_clients WHERE id = p_external_client_id;
END;
$function$;
