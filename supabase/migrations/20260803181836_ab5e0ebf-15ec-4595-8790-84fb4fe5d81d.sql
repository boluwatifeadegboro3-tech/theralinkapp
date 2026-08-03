DROP FUNCTION IF EXISTS public.get_discoverable_therapists();
CREATE FUNCTION public.get_discoverable_therapists()
RETURNS TABLE(id uuid, nickname text, public_bio text, public_region text, public_modality text, public_languages text[], therapist_avatar_url text, public_photo_url text, public_display_name text, accreditation_body text, accreditation_number text, public_focus_areas text[], public_session_format text, public_accepting_clients boolean, public_client_types text[], public_qualifications text[], public_what_to_expect text, public_style_descriptors text[], public_good_fit_if text[], public_years_experience integer, public_city text, public_country text, response_time_hours integer, availability_windows jsonb, intro_video_url text, session_formats text[], therapist_modalities text[], therapist_specialties text[], professional_title text, session_length_minutes integer, timezone text, therapist_how_i_work text, therapist_fees_note text, therapist_hourly_rate numeric, therapist_currency text, therapist_verified boolean, accepted_client_countries text[], client_location_note text, lgbtq_affirming boolean)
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
    p.client_location_note,
    COALESCE(p.lgbtq_affirming, false)
  FROM public.profiles p
  WHERE p.discoverable = true;
$function$;
GRANT EXECUTE ON FUNCTION public.get_discoverable_therapists() TO anon, authenticated, service_role;

DROP FUNCTION IF EXISTS public.get_marketplace_therapists();
CREATE FUNCTION public.get_marketplace_therapists()
RETURNS TABLE(id uuid, nickname text, therapist_bio text, therapist_specialties text[], therapist_hourly_rate integer, therapist_available boolean, therapist_verified boolean, therapist_avatar_url text, lgbtq_affirming boolean)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    RETURN QUERY
    SELECT
        p.id,
        p.nickname,
        p.therapist_bio,
        p.therapist_specialties,
        p.therapist_hourly_rate,
        p.therapist_available,
        p.therapist_verified,
        p.therapist_avatar_url,
        COALESCE(p.lgbtq_affirming, false)
    FROM profiles p
    WHERE p.therapist_available = true
    ORDER BY p.therapist_verified DESC, p.therapist_hourly_rate ASC NULLS LAST;
END;
$function$;
GRANT EXECUTE ON FUNCTION public.get_marketplace_therapists() TO authenticated, service_role;