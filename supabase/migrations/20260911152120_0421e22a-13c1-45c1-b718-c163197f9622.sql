-- Therapist onboarding writes fee/sliding-scale/accessibility fields under
-- public_* column names; the separate post-onboarding Profile tab writes a
-- differently-named set for the same concepts. get_discoverable_therapists
-- (the public marketplace listing) only ever read the Profile-tab columns,
-- so anything entered during onboarding silently never appeared publicly
-- until it was manually re-entered elsewhere. This fixes the fee pair with
-- a same-type COALESCE and adds sliding_scale/accessibility_notes as new
-- output columns. response_time_hours (integer) and avg_response_time
-- (free text) are intentionally NOT collapsed into one field here — they're
-- different types entered via different forms, and picking one would
-- silently discard whichever the therapist actually filled in. Both are
-- exposed so the frontend can show whichever is present.
--
-- No auth guard to preserve (this RPC is intentionally public/anonymous
-- readable for the marketplace, already filtered to discoverable = true).
-- Adding output columns changes the return type, so this requires
-- DROP + CREATE rather than CREATE OR REPLACE.

DROP FUNCTION IF EXISTS public.get_discoverable_therapists();

CREATE FUNCTION public.get_discoverable_therapists()
 RETURNS TABLE(id uuid, nickname text, public_bio text, public_region text, public_modality text, public_languages text[], therapist_avatar_url text, public_photo_url text, public_display_name text, accreditation_body text, accreditation_number text, public_focus_areas text[], public_session_format text, public_accepting_clients boolean, public_client_types text[], public_qualifications text[], public_what_to_expect text, public_style_descriptors text[], public_good_fit_if text[], public_years_experience integer, public_city text, public_country text, response_time_hours integer, avg_response_time_label text, availability_windows jsonb, intro_video_url text, session_formats text[], therapist_modalities text[], therapist_specialties text[], professional_title text, session_length_minutes integer, timezone text, therapist_how_i_work text, therapist_fees_note text, therapist_hourly_rate numeric, therapist_currency text, therapist_verified boolean, accepted_client_countries text[], client_location_note text, lgbtq_affirming boolean, sliding_scale boolean, accessibility_notes text)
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
    p.avg_response_time AS avg_response_time_label,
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
    COALESCE(p.therapist_hourly_rate, p.public_fee_amount) AS therapist_hourly_rate,
    COALESCE(p.therapist_currency, p.public_fee_currency) AS therapist_currency,
    p.therapist_verified,
    p.accepted_client_countries,
    p.client_location_note,
    COALESCE(p.lgbtq_affirming, false),
    COALESCE(p.sliding_scale, p.public_sliding_scale, false) AS sliding_scale,
    COALESCE(p.accessibility_notes, p.accessibility_info) AS accessibility_notes
  FROM public.profiles p
  WHERE p.discoverable = true
    AND EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = p.id AND ur.role = 'therapist'::app_role
    );
$function$;

-- DROP FUNCTION removes prior grants along with the old function object —
-- re-grant exactly what the latest prior migration granted, or the public
-- marketplace silently stops working for anonymous visitors.
GRANT EXECUTE ON FUNCTION public.get_discoverable_therapists() TO anon, authenticated, service_role;
