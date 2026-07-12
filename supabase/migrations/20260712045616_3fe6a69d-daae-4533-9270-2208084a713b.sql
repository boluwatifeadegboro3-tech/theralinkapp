
-- =========================================================================
-- 1. client_requests
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.client_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  client_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  therapist_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','accepted','declined','cancelled','expired')),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '30 days'),
  responded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS client_requests_unique_pending
  ON public.client_requests(client_user_id, therapist_user_id)
  WHERE status = 'pending';

CREATE INDEX IF NOT EXISTS client_requests_client_idx ON public.client_requests(client_user_id);
CREATE INDEX IF NOT EXISTS client_requests_therapist_idx ON public.client_requests(therapist_user_id);

GRANT SELECT, INSERT, UPDATE ON public.client_requests TO authenticated;
GRANT ALL ON public.client_requests TO service_role;

ALTER TABLE public.client_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Clients can view own requests" ON public.client_requests;
CREATE POLICY "Clients can view own requests"
  ON public.client_requests FOR SELECT TO authenticated
  USING (auth.uid() = client_user_id);

DROP POLICY IF EXISTS "Therapists can view requests to them" ON public.client_requests;
CREATE POLICY "Therapists can view requests to them"
  ON public.client_requests FOR SELECT TO authenticated
  USING (auth.uid() = therapist_user_id);

DROP POLICY IF EXISTS "Clients can create their own requests" ON public.client_requests;
CREATE POLICY "Clients can create their own requests"
  ON public.client_requests FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = client_user_id AND status = 'pending');

DROP POLICY IF EXISTS "Clients can cancel own pending requests" ON public.client_requests;
CREATE POLICY "Clients can cancel own pending requests"
  ON public.client_requests FOR UPDATE TO authenticated
  USING (auth.uid() = client_user_id AND status = 'pending')
  WITH CHECK (auth.uid() = client_user_id AND status IN ('pending','cancelled'));

DROP POLICY IF EXISTS "Therapists can respond to their requests" ON public.client_requests;
CREATE POLICY "Therapists can respond to their requests"
  ON public.client_requests FOR UPDATE TO authenticated
  USING (auth.uid() = therapist_user_id)
  WITH CHECK (auth.uid() = therapist_user_id);

DROP TRIGGER IF EXISTS trg_client_requests_updated ON public.client_requests;
CREATE TRIGGER trg_client_requests_updated
  BEFORE UPDATE ON public.client_requests
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =========================================================================
-- 2. connection_history
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.connection_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  client_user_id UUID NOT NULL,
  therapist_user_id UUID NOT NULL,
  initiator_role TEXT NOT NULL CHECK (initiator_role IN ('client','therapist')),
  event TEXT NOT NULL CHECK (event IN ('requested','accepted','declined','cancelled','expired','disconnected')),
  source_table TEXT,
  source_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS connection_history_client_idx ON public.connection_history(client_user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS connection_history_therapist_idx ON public.connection_history(therapist_user_id, created_at DESC);

GRANT SELECT, INSERT ON public.connection_history TO authenticated;
GRANT ALL ON public.connection_history TO service_role;

ALTER TABLE public.connection_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Own connection history visible to client or therapist" ON public.connection_history;
CREATE POLICY "Own connection history visible to client or therapist"
  ON public.connection_history FOR SELECT TO authenticated
  USING (auth.uid() = client_user_id OR auth.uid() = therapist_user_id);

-- Trigger: notify therapist when a client request is created
CREATE OR REPLACE FUNCTION public.notify_therapist_client_request()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  client_name TEXT;
BEGIN
  SELECT COALESCE(nickname, public_display_name, 'A client')
    INTO client_name FROM public.profiles WHERE id = NEW.client_user_id;

  INSERT INTO public.notifications (user_id, kind, title, body, route)
  VALUES (
    NEW.therapist_user_id,
    'client_connection_request',
    'New connection request',
    client_name || ' would like to connect with you.',
    '/therapist?tab=requests&subtab=pending&request=' || NEW.id::text
  );

  INSERT INTO public.connection_history (client_user_id, therapist_user_id, initiator_role, event, source_table, source_id)
  VALUES (NEW.client_user_id, NEW.therapist_user_id, 'client', 'requested', 'client_requests', NEW.id);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_client_request_notify ON public.client_requests;
CREATE TRIGGER trg_client_request_notify
  AFTER INSERT ON public.client_requests
  FOR EACH ROW EXECUTE FUNCTION public.notify_therapist_client_request();

-- Trigger: on accept/decline, notify client + activate therapist_clients row
CREATE OR REPLACE FUNCTION public.on_client_request_response()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.status = 'accepted' AND (OLD.status IS DISTINCT FROM 'accepted') THEN
    INSERT INTO public.therapist_clients (therapist_user_id, client_user_id, status, connected_at)
    VALUES (NEW.therapist_user_id, NEW.client_user_id, 'active', now())
    ON CONFLICT (therapist_user_id, client_user_id)
    DO UPDATE SET status = 'active', connected_at = COALESCE(public.therapist_clients.connected_at, now());

    INSERT INTO public.notifications (user_id, kind, title, body, route)
    VALUES (NEW.client_user_id, 'connection_accepted', 'Connection request accepted',
      'Your therapist accepted your connection request.', '/connections?tab=connected');

    INSERT INTO public.connection_history (client_user_id, therapist_user_id, initiator_role, event, source_table, source_id)
    VALUES (NEW.client_user_id, NEW.therapist_user_id, 'client', 'accepted', 'client_requests', NEW.id);

  ELSIF NEW.status = 'declined' AND (OLD.status IS DISTINCT FROM 'declined') THEN
    INSERT INTO public.notifications (user_id, kind, title, body, route)
    VALUES (NEW.client_user_id, 'connection_declined', 'Connection request update',
      'Your therapist has responded to your request.', '/connections?tab=declined');
    INSERT INTO public.connection_history (client_user_id, therapist_user_id, initiator_role, event, source_table, source_id)
    VALUES (NEW.client_user_id, NEW.therapist_user_id, 'client', 'declined', 'client_requests', NEW.id);

  ELSIF NEW.status = 'cancelled' AND (OLD.status IS DISTINCT FROM 'cancelled') THEN
    INSERT INTO public.connection_history (client_user_id, therapist_user_id, initiator_role, event, source_table, source_id)
    VALUES (NEW.client_user_id, NEW.therapist_user_id, 'client', 'cancelled', 'client_requests', NEW.id);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_client_request_response ON public.client_requests;
CREATE TRIGGER trg_client_request_response
  AFTER UPDATE ON public.client_requests
  FOR EACH ROW EXECUTE FUNCTION public.on_client_request_response();

-- =========================================================================
-- 3. Therapist profile: draft/published, completeness, new fields
-- =========================================================================
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS profile_status TEXT NOT NULL DEFAULT 'draft'
    CHECK (profile_status IN ('draft','published')),
  ADD COLUMN IF NOT EXISTS profile_completeness INT NOT NULL DEFAULT 0
    CHECK (profile_completeness BETWEEN 0 AND 100),
  ADD COLUMN IF NOT EXISTS professional_title TEXT,
  ADD COLUMN IF NOT EXISTS license_number TEXT,
  ADD COLUMN IF NOT EXISTS years_experience INT,
  ADD COLUMN IF NOT EXISTS therapist_modalities TEXT[] DEFAULT '{}'::TEXT[],
  ADD COLUMN IF NOT EXISTS therapist_languages TEXT[] DEFAULT '{}'::TEXT[],
  ADD COLUMN IF NOT EXISTS session_formats TEXT[] DEFAULT '{}'::TEXT[],
  ADD COLUMN IF NOT EXISTS country TEXT,
  ADD COLUMN IF NOT EXISTS timezone TEXT,
  ADD COLUMN IF NOT EXISTS who_i_work_with TEXT,
  ADD COLUMN IF NOT EXISTS availability_summary TEXT,
  ADD COLUMN IF NOT EXISTS intro_video_url TEXT,
  ADD COLUMN IF NOT EXISTS sliding_scale_note TEXT,
  ADD COLUMN IF NOT EXISTS insurance_accepted TEXT[] DEFAULT '{}'::TEXT[],
  ADD COLUMN IF NOT EXISTS education TEXT,
  ADD COLUMN IF NOT EXISTS memberships TEXT,
  ADD COLUMN IF NOT EXISTS website_url TEXT,
  ADD COLUMN IF NOT EXISTS social_links JSONB DEFAULT '{}'::JSONB,
  ADD COLUMN IF NOT EXISTS additional_certifications TEXT,
  ADD COLUMN IF NOT EXISTS office_address TEXT;

CREATE OR REPLACE FUNCTION public.compute_therapist_profile_completeness(p_profile public.profiles)
RETURNS INT LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  is_therapist BOOLEAN;
  total INT := 15;
  score INT := 0;
BEGIN
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = p_profile.id AND role = 'therapist')
    INTO is_therapist;
  IF NOT is_therapist THEN RETURN 0; END IF;

  IF NULLIF(p_profile.nickname,'') IS NOT NULL OR NULLIF(p_profile.public_display_name,'') IS NOT NULL THEN score := score + 1; END IF;
  IF NULLIF(p_profile.therapist_avatar_url,'') IS NOT NULL THEN score := score + 1; END IF;
  IF NULLIF(p_profile.professional_title,'') IS NOT NULL THEN score := score + 1; END IF;
  IF NULLIF(p_profile.license_number,'') IS NOT NULL THEN score := score + 1; END IF;
  IF p_profile.years_experience IS NOT NULL THEN score := score + 1; END IF;
  IF COALESCE(array_length(p_profile.therapist_specialties,1),0) > 0 THEN score := score + 1; END IF;
  IF COALESCE(array_length(p_profile.therapist_modalities,1),0) > 0 THEN score := score + 1; END IF;
  IF COALESCE(array_length(p_profile.therapist_languages,1),0) > 0 THEN score := score + 1; END IF;
  IF COALESCE(array_length(p_profile.session_formats,1),0) > 0 THEN score := score + 1; END IF;
  IF NULLIF(p_profile.country,'') IS NOT NULL THEN score := score + 1; END IF;
  IF NULLIF(p_profile.timezone,'') IS NOT NULL THEN score := score + 1; END IF;
  IF p_profile.therapist_hourly_rate IS NOT NULL THEN score := score + 1; END IF;
  IF length(COALESCE(p_profile.therapist_bio,'')) >= 150 THEN score := score + 1; END IF;
  IF NULLIF(p_profile.who_i_work_with,'') IS NOT NULL THEN score := score + 1; END IF;
  IF NULLIF(p_profile.availability_summary,'') IS NOT NULL THEN score := score + 1; END IF;
  RETURN (score * 100) / total;
END;
$$;

CREATE OR REPLACE FUNCTION public.trg_profiles_completeness()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  NEW.profile_completeness := public.compute_therapist_profile_completeness(NEW);
  IF NEW.profile_completeness < 100 AND NEW.profile_status = 'published' THEN
    NEW.profile_status := 'draft';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_completeness_bu ON public.profiles;
CREATE TRIGGER trg_profiles_completeness_bu
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.trg_profiles_completeness();
