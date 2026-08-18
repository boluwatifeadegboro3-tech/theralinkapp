-- 1. Founder live users: include signup source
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
      coalesce(
        nullif((SELECT sa.source_label FROM public.signup_attributions sa WHERE sa.user_id = p.id ORDER BY sa.created_at ASC LIMIT 1), ''),
        nullif((SELECT sa.utm_source FROM public.signup_attributions sa WHERE sa.user_id = p.id ORDER BY sa.created_at ASC LIMIT 1), ''),
        nullif(p.referral_source, ''),
        'Direct'
      ) AS signup_source,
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

-- 2. Does an account exist for this email? boolean only.
CREATE OR REPLACE FUNCTION public.account_exists_for_email(_email text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM auth.users u WHERE lower(u.email) = lower(trim(coalesce(_email, '')))
  ) AND length(trim(coalesce(_email, ''))) > 3;
$$;

GRANT EXECUTE ON FUNCTION public.account_exists_for_email(text) TO anon, authenticated;

-- 3. Clear notifications once a connection request is handled
CREATE OR REPLACE FUNCTION public.resolve_client_request_notifications()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status AND NEW.status <> 'pending' THEN
    UPDATE public.notifications
       SET read_at = coalesce(read_at, now()),
           dismissed_at = coalesce(dismissed_at, now())
     WHERE user_id = NEW.therapist_user_id
       AND kind = 'client_connection_request'
       AND coalesce(route, '') LIKE '%' || NEW.id::text || '%';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_resolve_client_request_notifications ON public.client_requests;
CREATE TRIGGER trg_resolve_client_request_notifications
AFTER UPDATE ON public.client_requests
FOR EACH ROW EXECUTE FUNCTION public.resolve_client_request_notifications();

-- 4. Clear session-request alerts once handled
CREATE OR REPLACE FUNCTION public.resolve_session_request_notifications()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status AND NEW.status <> 'pending' THEN
    UPDATE public.message_notifications
       SET read_at = coalesce(read_at, now())
     WHERE message_type = 'session_request'
       AND reference_id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_resolve_session_request_notifications ON public.session_requests;
CREATE TRIGGER trg_resolve_session_request_notifications
AFTER UPDATE ON public.session_requests
FOR EACH ROW EXECUTE FUNCTION public.resolve_session_request_notifications();