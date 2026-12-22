-- 1. Free introductory consultation.
--
-- A therapist who chose "Offer a free introductory consultation" gives each
-- connected client one free first request, even when they charge a session
-- fee. The request is marked is_free_consultation; when the therapist
-- confirms it, the session it books is marked too and needs no payment.
-- Every other request and session still follows the paid rules.

ALTER TABLE public.session_requests
  ADD COLUMN IF NOT EXISTS is_free_consultation boolean NOT NULL DEFAULT false;
ALTER TABLE public.therapist_client_video_sessions
  ADD COLUMN IF NOT EXISTS is_free_consultation boolean NOT NULL DEFAULT false;

-- True while this connection can still use its free intro: the therapist
-- offers one, and no free intro has been requested (and not declined) or
-- booked on this connection.
CREATE OR REPLACE FUNCTION public.free_intro_available(p_therapist_client_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.therapist_clients tc
    JOIN public.profiles p ON p.id = tc.therapist_user_id
    WHERE tc.id = p_therapist_client_id
      AND tc.status = 'active'
      AND COALESCE(p.free_consultation, false)
      AND (auth.uid() IS NULL OR auth.uid() IN (tc.client_user_id, tc.therapist_user_id))
  )
  AND NOT EXISTS (
    SELECT 1 FROM public.session_requests r
    WHERE r.therapist_client_id = p_therapist_client_id
      AND r.is_free_consultation
      AND r.status NOT IN ('declined', 'cancelled', 'withdrawn')
  )
  AND NOT EXISTS (
    SELECT 1 FROM public.therapist_client_video_sessions v
    WHERE v.therapist_client_id = p_therapist_client_id
      AND v.is_free_consultation
  );
$$;
REVOKE ALL ON FUNCTION public.free_intro_available(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.free_intro_available(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.require_payment_before_session_request()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RETURN NEW; END IF; -- payment system / server
  IF NEW.is_free_consultation THEN
    IF NOT EXISTS (
      SELECT 1 FROM public.therapist_clients tc
      WHERE tc.id = NEW.therapist_client_id AND tc.client_user_id = auth.uid()
    ) OR NOT public.free_intro_available(NEW.therapist_client_id) THEN
      RAISE EXCEPTION 'free_intro_unavailable';
    END IF;
    RETURN NEW;
  END IF;
  IF public.has_role(auth.uid(), 'admin'::public.app_role) THEN RETURN NEW; END IF;
  IF EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    JOIN public.therapist_session_fees f ON f.therapist_id = tc.therapist_user_id
    WHERE tc.id = NEW.therapist_client_id
      AND public.therapist_takes_cards(tc.therapist_user_id)
  ) THEN
    RAISE EXCEPTION 'payment_required';
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.require_payment_before_session_request() FROM public, anon, authenticated;

-- Nobody can turn an ordinary request into a free one afterwards.
CREATE OR REPLACE FUNCTION public.keep_free_consultation_flag()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NOT NULL THEN
    NEW.is_free_consultation := OLD.is_free_consultation;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS keep_free_consultation_flag ON public.session_requests;
CREATE TRIGGER keep_free_consultation_flag BEFORE UPDATE ON public.session_requests
  FOR EACH ROW EXECUTE FUNCTION public.keep_free_consultation_flag();
DROP TRIGGER IF EXISTS keep_free_consultation_flag ON public.therapist_client_video_sessions;
CREATE TRIGGER keep_free_consultation_flag BEFORE UPDATE ON public.therapist_client_video_sessions
  FOR EACH ROW EXECUTE FUNCTION public.keep_free_consultation_flag();

-- A free session is allowed only for the therapist confirming that
-- connection's free intro request, at the time the client asked for.
CREATE OR REPLACE FUNCTION public.require_payment_before_booking()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF auth.uid() IS NULL THEN RETURN NEW; END IF; -- verified-payment path / server
  IF NEW.is_free_consultation THEN
    IF NOT EXISTS (
      SELECT 1 FROM public.therapist_clients tc
      JOIN public.session_requests r ON r.therapist_client_id = tc.id
      WHERE tc.id = NEW.therapist_client_id
        AND tc.therapist_user_id = auth.uid()
        AND r.is_free_consultation
        AND r.status IN ('pending', 'confirmed')
        AND r.proposed_time = NEW.scheduled_for
    ) OR EXISTS (
      SELECT 1 FROM public.therapist_client_video_sessions v
      WHERE v.therapist_client_id = NEW.therapist_client_id AND v.is_free_consultation
    ) THEN
      RAISE EXCEPTION 'free_intro_unavailable';
    END IF;
    RETURN NEW;
  END IF;
  -- Admin accounts booking as the client never pay.
  IF public.has_role(auth.uid(), 'admin'::public.app_role) AND EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.id = NEW.therapist_client_id AND tc.client_user_id = auth.uid()
  ) THEN
    RETURN NEW;
  END IF;
  IF EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    JOIN public.therapist_session_fees f ON f.therapist_id = tc.therapist_user_id
    WHERE tc.id = NEW.therapist_client_id
      AND public.therapist_takes_cards(tc.therapist_user_id)
  ) THEN
    RAISE EXCEPTION 'payment_required';
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.require_payment_before_booking() FROM public, anon, authenticated;

-- 2. A connected client sees their therapist's full "getting started"
-- answers on the profile, including the treatment philosophy, even when the
-- therapist is not listed in the directory.
CREATE OR REPLACE FUNCTION public.get_connected_therapist_details(p_therapist_user_id uuid)
 RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT jsonb_build_object(
    'display_name', COALESCE(NULLIF(p.public_display_name, ''), NULLIF(p.nickname, '')),
    'avatar_url', COALESCE(NULLIF(p.public_photo_url, ''), NULLIF(p.therapist_avatar_url, '')),
    'bio', COALESCE(NULLIF(p.public_bio, ''), NULLIF(p.therapist_bio, '')),
    'modality', NULLIF(p.public_modality, ''),
    'pronouns', NULLIF(p.public_pronouns, ''),
    'region', NULLIF(p.public_region, ''),
    'languages', COALESCE(to_jsonb(p.public_languages), '[]'::jsonb),
    'focus_areas', COALESCE(to_jsonb(p.public_focus_areas), '[]'::jsonb),
    'session_format', NULLIF(p.public_session_format, ''),
    'qualifications', COALESCE(to_jsonb(p.public_qualifications), '[]'::jsonb),
    'years_experience', p.public_years_experience,
    'how_i_work', NULLIF(p.therapist_how_i_work, ''),
    'verified', COALESCE(p.therapist_verified, false),
    'treatment_philosophy', NULLIF(p.treatment_philosophy, ''),
    'welcome_message', NULLIF(p.welcome_message, ''),
    'first_session_expectations', NULLIF(p.first_session_expectations, ''),
    'free_consultation', COALESCE(p.free_consultation, false))
  FROM public.profiles p
  WHERE p.id = p_therapist_user_id
    AND EXISTS (SELECT 1 FROM public.therapist_clients tc
      WHERE tc.therapist_user_id = p_therapist_user_id AND tc.client_user_id = auth.uid() AND tc.status = 'active');
$function$;
REVOKE ALL ON FUNCTION public.get_connected_therapist_details(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_connected_therapist_details(uuid) TO authenticated;
