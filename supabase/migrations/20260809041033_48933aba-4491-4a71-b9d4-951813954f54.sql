CREATE OR REPLACE FUNCTION public.founder_live_users(_limit integer DEFAULT 200, _search text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  _email text;
  _users jsonb;
  _counts jsonb;
BEGIN
  SELECT lower(email) INTO _email FROM auth.users WHERE id = auth.uid();
  IF _email IS DISTINCT FROM 'boluwatifeadegboro3@gmail.com' THEN
    RAISE EXCEPTION 'Not authorised';
  END IF;

  SELECT jsonb_build_object(
    'online_now', count(*) FILTER (WHERE p.last_active_at > now() - interval '2 minutes'),
    'active_today', count(*) FILTER (WHERE p.last_active_at > now() - interval '24 hours'),
    'active_week', count(*) FILTER (WHERE p.last_active_at > now() - interval '7 days'),
    'active_month', count(*) FILTER (WHERE p.last_active_at > now() - interval '30 days'),
    'total_users', count(*)
  ) INTO _counts
  FROM public.profiles p;

  SELECT coalesce(jsonb_agg(row_to_json(u)), '[]'::jsonb) INTO _users FROM (
    SELECT
      p.id,
      coalesce(nullif(p.public_display_name,''), nullif(p.nickname,''), split_part(coalesce(p.email,''),'@',1), 'Unnamed') AS name,
      p.email,
      p.country,
      p.created_at,
      p.last_active_at,
      (SELECT count(DISTINCT date(c.created_at)) FROM public.check_ins c
        WHERE c.user_id = p.id AND c.created_at > now() - interval '7 days') AS current_streak,
      EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = p.id AND ur.role = 'therapist'::app_role) AS is_therapist,
      (SELECT count(*) FROM public.check_ins c WHERE c.user_id = p.id) AS check_ins,
      (SELECT count(*) FROM public.reflections r WHERE r.user_id = p.id) AS reflections,
      (SELECT count(*) FROM public.chat_conversations cc WHERE cc.user_id = p.id) AS ai_chats,
      (SELECT c.mood_int FROM public.check_ins c WHERE c.user_id = p.id ORDER BY c.created_at DESC LIMIT 1) AS latest_mood,
      EXISTS (SELECT 1 FROM public.therapist_clients tc WHERE tc.client_user_id = p.id AND tc.status = 'active') AS therapist_connected
    FROM public.profiles p
    WHERE _search IS NULL
       OR p.email ILIKE '%' || _search || '%'
       OR coalesce(p.nickname, '') ILIKE '%' || _search || '%'
       OR coalesce(p.public_display_name, '') ILIKE '%' || _search || '%'
    ORDER BY p.last_active_at DESC NULLS LAST
    LIMIT greatest(1, least(_limit, 500))
  ) u;

  RETURN jsonb_build_object('counts', _counts, 'users', _users);
END;
$function$;

CREATE OR REPLACE FUNCTION public.founder_activity_feed(_limit integer DEFAULT 60)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  _email text; _out jsonb;
BEGIN
  SELECT lower(email) INTO _email FROM auth.users WHERE id = auth.uid();
  IF _email IS DISTINCT FROM 'boluwatifeadegboro3@gmail.com' THEN
    RAISE EXCEPTION 'Not authorised';
  END IF;

  SELECT coalesce(jsonb_agg(row_to_json(e) ORDER BY e.at DESC), '[]'::jsonb) INTO _out FROM (
    SELECT 'signup' AS kind,
           coalesce(nullif(p.nickname,''), nullif(p.public_display_name,''), 'Someone') AS who,
           CASE WHEN EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = p.id AND ur.role = 'therapist'::app_role)
                THEN 'Therapist joined' ELSE 'New user registered' END AS label,
           p.created_at AS at
    FROM public.profiles p WHERE p.created_at > now() - interval '7 days'
    UNION ALL
    SELECT 'check_in', coalesce(nullif(p.nickname,''), nullif(p.public_display_name,''), 'Someone'), 'Completed a check-in', c.created_at
    FROM public.check_ins c JOIN public.profiles p ON p.id = c.user_id
    WHERE c.created_at > now() - interval '7 days' AND coalesce(c.is_demo,false) = false
    UNION ALL
    SELECT 'journal', coalesce(nullif(p.nickname,''), nullif(p.public_display_name,''), 'Someone'), 'Wrote a journal entry', r.created_at
    FROM public.reflections r JOIN public.profiles p ON p.id = r.user_id
    WHERE r.created_at > now() - interval '7 days'
    UNION ALL
    SELECT 'ai', coalesce(nullif(p.nickname,''), nullif(p.public_display_name,''), 'Someone'), 'Started an AI conversation', cc.created_at
    FROM public.chat_conversations cc JOIN public.profiles p ON p.id = cc.user_id
    WHERE cc.created_at > now() - interval '7 days'
    UNION ALL
    SELECT 'connection', coalesce(nullif(p.nickname,''), nullif(p.public_display_name,''), 'Someone'), 'Connected with a therapist', tc.connected_at
    FROM public.therapist_clients tc JOIN public.profiles p ON p.id = tc.client_user_id
    WHERE tc.connected_at > now() - interval '7 days' AND coalesce(tc.is_demo,false) = false
    UNION ALL
    SELECT 'tool', coalesce(nullif(p.nickname,''), nullif(p.public_display_name,''), 'Someone'), 'Completed ' || ute.tool_type, ute.created_at
    FROM public.user_tool_entries ute JOIN public.profiles p ON p.id = ute.user_id
    WHERE ute.created_at > now() - interval '7 days'
    ORDER BY at DESC
    LIMIT greatest(1, least(_limit, 200))
  ) e;

  RETURN _out;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_discoverable_therapists()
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
  WHERE p.discoverable = true
    AND EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = p.id AND ur.role = 'therapist'::app_role
    );
$function$;