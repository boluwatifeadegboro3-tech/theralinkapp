CREATE OR REPLACE FUNCTION public.founder_live_users(_limit int DEFAULT 200, _search text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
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
      coalesce(p.nickname, p.full_name, 'Unnamed') AS name,
      p.email,
      p.country,
      p.created_at,
      p.last_active_at,
      p.current_streak,
      p.is_therapist,
      (SELECT count(*) FROM public.check_ins c WHERE c.user_id = p.id) AS check_ins,
      (SELECT count(*) FROM public.reflections r WHERE r.user_id = p.id) AS reflections,
      (SELECT count(*) FROM public.chat_conversations cc WHERE cc.user_id = p.id) AS ai_chats,
      (SELECT c.mood_int FROM public.check_ins c WHERE c.user_id = p.id ORDER BY c.created_at DESC LIMIT 1) AS latest_mood,
      EXISTS (SELECT 1 FROM public.therapist_clients tc WHERE tc.client_id = p.id AND tc.status = 'active') AS therapist_connected
    FROM public.profiles p
    WHERE _search IS NULL
       OR p.email ILIKE '%' || _search || '%'
       OR coalesce(p.nickname, '') ILIKE '%' || _search || '%'
       OR coalesce(p.full_name, '') ILIKE '%' || _search || '%'
    ORDER BY p.last_active_at DESC NULLS LAST
    LIMIT greatest(1, least(_limit, 500))
  ) u;

  RETURN jsonb_build_object('counts', _counts, 'users', _users);
END;
$$;

REVOKE ALL ON FUNCTION public.founder_live_users(int, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.founder_live_users(int, text) TO authenticated;