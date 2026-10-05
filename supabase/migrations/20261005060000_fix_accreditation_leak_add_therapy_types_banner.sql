-- Three fixes to get_discoverable_therapists(), the public marketplace RPC:
--
-- 1. PRIVACY BUG: accreditation_body/accreditation_number were falling back
--    to licensing_body/license_number (the private signup/verification
--    fields reviewed in CredentialReviewModal.tsx) via COALESCE, with no
--    gate on discoverable_show_accreditation at all. A therapist's consent
--    toggle in DiscoverabilitySection.tsx did nothing, and even a therapist
--    who never filled in the dedicated public accreditation fields could
--    have their private license number exposed. This restores the gate
--    this RPC had in earlier migrations (e.g. 20260724022407) and removes
--    the private-column fallback entirely — the public RPC must never read
--    licensing_body/license_number.
-- 2. therapy_types is collected in TherapistProfileView.tsx and saved, but
--    was never in this RPC's output, so it can never be rendered publicly.
--    Adding it as a live column (no admin-approval twin exists for it).
-- 3. profile_banner_url has full onboarding + admin-approval-gated edit
--    infrastructure (ProfileChangesTab.tsx's FIELDS list) but was never
--    returned here, so the public profile can never show it. Adding it as
--    a live column — the _pending twin is intentionally NOT read here, same
--    rule as welcome_message/treatment_philosophy/cultural_expertise above.
--
-- Adding output columns changes the return type, so DROP + CREATE again.

DROP FUNCTION IF EXISTS public.get_discoverable_therapists();

CREATE FUNCTION public.get_discoverable_therapists()
 RETURNS TABLE(id uuid, nickname text, public_bio text, public_region text, public_modality text, public_languages text[], therapist_avatar_url text, public_photo_url text, public_display_name text, accreditation_body text, accreditation_number text, public_focus_areas text[], public_session_format text, public_accepting_clients boolean, public_client_types text[], public_qualifications text[], public_what_to_expect text, public_style_descriptors text[], public_good_fit_if text[], public_years_experience integer, public_city text, public_country text, response_time_hours integer, avg_response_time_label text, availability_windows jsonb, intro_video_url text, session_formats text[], therapist_modalities text[], therapist_specialties text[], professional_title text, session_length_minutes integer, timezone text, therapist_how_i_work text, therapist_fees_note text, therapist_hourly_rate numeric, therapist_currency text, therapist_verified boolean, accepted_client_countries text[], client_location_note text, lgbtq_affirming boolean, sliding_scale boolean, accessibility_notes text, education_details text, professional_memberships text[], additional_certifications text, practice_website text, insurance_accepted text[], cancellation_policy text, social_links jsonb, free_consultation boolean, evening_weekend_availability boolean, public_pronouns text, years_licensed integer, who_i_work_with text, first_session_expectations text, awards text, publications text, faith_based boolean, min_client_age integer, max_client_age integer, sliding_scale_note text, session_fee_min numeric, session_fee_max numeric, short_bio text, website_url text, welcome_message text, treatment_philosophy text, cultural_expertise text[], therapy_types text[], profile_banner_url text)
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
    CASE WHEN p.discoverable_show_accreditation THEN p.accreditation_body ELSE NULL END AS accreditation_body,
    CASE WHEN p.discoverable_show_accreditation THEN p.accreditation_number ELSE NULL END AS accreditation_number,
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
    COALESCE(p.accessibility_notes, p.accessibility_info) AS accessibility_notes,
    p.education_details,
    p.professional_memberships,
    p.additional_certifications,
    p.practice_website,
    p.insurance_accepted,
    p.cancellation_policy,
    p.social_links,
    p.free_consultation,
    p.evening_weekend_availability,
    p.public_pronouns,
    p.years_licensed,
    p.who_i_work_with,
    p.first_session_expectations,
    p.awards,
    p.publications,
    p.faith_based,
    p.min_client_age,
    p.max_client_age,
    p.sliding_scale_note,
    p.session_fee_min,
    p.session_fee_max,
    p.short_bio,
    p.website_url,
    p.welcome_message,
    p.treatment_philosophy,
    p.cultural_expertise,
    p.therapy_types,
    p.profile_banner_url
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
