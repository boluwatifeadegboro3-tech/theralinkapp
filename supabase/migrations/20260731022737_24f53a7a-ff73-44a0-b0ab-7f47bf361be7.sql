ALTER TABLE public.focus_recommendations
  ADD COLUMN IF NOT EXISTS severity smallint NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS plan_title text;

CREATE OR REPLACE FUNCTION public.get_discoverable_therapists()
 RETURNS TABLE(id uuid, nickname text, public_bio text, public_region text, public_modality text, public_languages text[], therapist_avatar_url text, public_photo_url text, public_display_name text, accreditation_body text, accreditation_number text, public_focus_areas text[], public_session_format text, public_accepting_clients boolean, public_client_types text[], public_qualifications text[], public_what_to_expect text, public_style_descriptors text[], public_good_fit_if text[], public_years_experience integer, public_city text, public_country text, response_time_hours integer, availability_windows jsonb, intro_video_url text, session_formats text[], therapist_modalities text[], therapist_specialties text[], professional_title text, session_length_minutes integer, timezone text, therapist_how_i_work text, therapist_fees_note text, therapist_hourly_rate numeric, therapist_currency text, therapist_verified boolean, accepted_client_countries text[], client_location_note text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT
    p.id,
    p.nickname,
    COALESCE(p.public_bio, p.therapist_bio) AS public_bio,
    p.public_region,
    p.public_modality,
    p.public_languages,
    p.therapist_avatar_url,
    COALESCE(p.public_photo_url, p.therapist_avatar_url) AS public_photo_url,
    COALESCE(p.public_display_name, p.nickname) AS public_display_name,
    COALESCE(p.accreditation_body, p.licensing_body) AS accreditation_body,
    COALESCE(p.accreditation_number, p.license_number) AS accreditation_number,
    COALESCE(p.public_focus_areas, p.therapist_specialties) AS public_focus_areas,
    p.public_session_format,
    COALESCE(p.public_accepting_clients, p.therapist_available, true) AS public_accepting_clients,
    p.public_client_types,
    p.public_qualifications,
    p.public_what_to_expect,
    p.public_style_descriptors,
    p.public_good_fit_if,
    COALESCE(p.public_years_experience, p.years_experience) AS public_years_experience,
    p.public_city,
    COALESCE(p.public_country, p.country) AS public_country,
    p.response_time_hours,
    p.availability_windows,
    p.intro_video_url,
    p.session_formats,
    p.therapist_modalities,
    p.therapist_specialties,
    p.professional_title,
    p.session_length_minutes,
    p.timezone,
    p.therapist_how_i_work,
    p.therapist_fees_note,
    p.therapist_hourly_rate,
    p.therapist_currency,
    p.therapist_verified,
    p.accepted_client_countries,
    p.client_location_note
  FROM public.profiles p
  WHERE p.discoverable = true;
$function$;

GRANT EXECUTE ON FUNCTION public.get_discoverable_therapists() TO authenticated, anon;

CREATE OR REPLACE FUNCTION public.attach_pending_invite_after_signup(_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
  v_invite record;
  v_legacy record;
  v_token_uuid uuid;
BEGIN
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('status','unauthenticated');
  END IF;

  BEGIN
    v_token_uuid := _token::uuid;
  EXCEPTION WHEN others THEN
    v_token_uuid := NULL;
  END;

  IF v_token_uuid IS NOT NULL THEN
    SELECT * INTO v_invite
    FROM public.client_invitations
    WHERE token = v_token_uuid
    LIMIT 1;

    IF FOUND THEN
      IF NOT public.is_verified_therapist(v_invite.therapist_user_id) THEN
        RETURN jsonb_build_object('status','inviter_not_verified_therapist');
      END IF;

      IF v_invite.status = 'accepted' THEN
        INSERT INTO public.therapist_clients (therapist_user_id, client_user_id, status, connected_at)
        VALUES (v_invite.therapist_user_id, v_user_id, 'active', now())
        ON CONFLICT (therapist_user_id, client_user_id)
        DO UPDATE SET status='active', connected_at=COALESCE(public.therapist_clients.connected_at, now());
        RETURN jsonb_build_object('status','already','therapist_user_id',v_invite.therapist_user_id);
      END IF;

      IF v_invite.status IN ('declined','cancelled') THEN
        RETURN jsonb_build_object('status','invalid');
      END IF;

      IF v_invite.expires_at IS NOT NULL AND v_invite.expires_at < now() THEN
        RETURN jsonb_build_object('status','expired');
      END IF;

      -- Email mismatch no longer blocks: possession of the link is the proof.

      UPDATE public.client_invitations
      SET status = 'accepted',
          responded_at = now(),
          invited_user_id = v_user_id
      WHERE id = v_invite.id;

      INSERT INTO public.therapist_clients (therapist_user_id, client_user_id, status, connected_at)
      VALUES (v_invite.therapist_user_id, v_user_id, 'active', now())
      ON CONFLICT (therapist_user_id, client_user_id)
      DO UPDATE SET status='active', connected_at=COALESCE(public.therapist_clients.connected_at, now());

      INSERT INTO public.notifications (user_id, kind, title, body, route, data)
      VALUES (v_invite.therapist_user_id, 'client_accepted_invite', 'Invitation accepted',
        'A client accepted your invitation.', '/therapist?tab=clients',
        jsonb_build_object('client_user_id', v_user_id));

      RETURN jsonb_build_object('status','accepted','therapist_user_id',v_invite.therapist_user_id);
    END IF;
  END IF;

  SELECT * INTO v_legacy
  FROM public.therapist_invite_tokens
  WHERE token::text = _token
  LIMIT 1;

  IF FOUND THEN
    IF NOT public.is_verified_therapist(v_legacy.therapist_user_id) THEN
      RETURN jsonb_build_object('status','inviter_not_verified_therapist');
    END IF;

    IF v_legacy.expires_at IS NOT NULL AND v_legacy.expires_at < now() THEN
      RETURN jsonb_build_object('status','expired');
    END IF;

    IF v_legacy.used_by IS NOT NULL AND v_legacy.used_by <> v_user_id THEN
      RETURN jsonb_build_object('status','invalid');
    END IF;

    IF v_legacy.used_by IS NULL THEN
      PERFORM public.accept_invite_token(v_legacy.token);
    END IF;

    INSERT INTO public.therapist_clients (therapist_user_id, client_user_id, status, connected_at)
    VALUES (v_legacy.therapist_user_id, v_user_id, 'active', now())
    ON CONFLICT (therapist_user_id, client_user_id)
    DO UPDATE SET status='active', connected_at=COALESCE(public.therapist_clients.connected_at, now());

    RETURN jsonb_build_object('status','accepted','therapist_user_id',v_legacy.therapist_user_id);
  END IF;

  RETURN jsonb_build_object('status','invalid');
END;
$function$;