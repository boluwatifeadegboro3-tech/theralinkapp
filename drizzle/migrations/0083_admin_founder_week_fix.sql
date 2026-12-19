-- Fix for admin_founder_week: therapist_applications has no created_at (use submitted_at),
-- refunds return a count and amount, and unpaid checkouts are counted correctly.
CREATE OR REPLACE FUNCTION public.admin_founder_week()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_now timestamptz := now();
  v_wk timestamptz := now() - interval '7 days';
  v_prev timestamptz := now() - interval '14 days';
  v_result jsonb;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Admins only' USING ERRCODE = '42501';
  END IF;

  WITH therapists AS (
    -- Therapists and admins are not counted as new clients.
    SELECT user_id FROM public.user_roles WHERE role IN ('therapist'::public.app_role, 'admin'::public.app_role)
  ),
  active_users AS (
    SELECT user_id, created_at FROM public.check_ins WHERE created_at >= v_prev
    UNION ALL
    SELECT user_id, created_at FROM public.user_tool_entries WHERE created_at >= v_prev
  )
  SELECT jsonb_build_object(
    'newClients', jsonb_build_array(
      (SELECT count(*) FROM public.profiles p WHERE p.created_at >= v_wk AND p.id NOT IN (SELECT user_id FROM therapists)),
      (SELECT count(*) FROM public.profiles p WHERE p.created_at >= v_prev AND p.created_at < v_wk AND p.id NOT IN (SELECT user_id FROM therapists))),
    'newTherapists', jsonb_build_array(
      (SELECT count(*) FROM public.therapist_applications a WHERE a.submitted_at >= v_wk),
      (SELECT count(*) FROM public.therapist_applications a WHERE a.submitted_at >= v_prev AND a.submitted_at < v_wk)),
    'activePeople', jsonb_build_array(
      (SELECT count(DISTINCT user_id) FROM active_users WHERE created_at >= v_wk),
      (SELECT count(DISTINCT user_id) FROM active_users WHERE created_at < v_wk)),
    'connections', jsonb_build_array(
      (SELECT count(*) FROM public.therapist_clients WHERE created_at >= v_wk AND client_user_id IS NOT NULL),
      (SELECT count(*) FROM public.therapist_clients WHERE created_at >= v_prev AND created_at < v_wk AND client_user_id IS NOT NULL)),
    'sessions', jsonb_build_array(
      (SELECT count(*) FROM public.therapist_client_video_sessions WHERE created_at >= v_wk AND coalesce(is_demo, false) = false),
      (SELECT count(*) FROM public.therapist_client_video_sessions WHERE created_at >= v_prev AND created_at < v_wk AND coalesce(is_demo, false) = false)),
    'paid', (SELECT coalesce(jsonb_agg(jsonb_build_object('currency', upper(currency), 'amount', total, 'count', n)), '[]'::jsonb)
             FROM (SELECT currency, sum(amount) AS total, count(*) AS n FROM public.session_charges
                   WHERE paid_status = 'paid' AND paid_at >= v_wk GROUP BY currency) x),
    'refunds', (SELECT jsonb_build_object('count', count(*), 'amount', coalesce(sum(amount), 0)) FROM public.session_charges WHERE refunded_at >= v_wk),
    -- Card checkouts started over a day ago that never completed.
    'failedPayments', (SELECT count(*) FROM public.session_charges WHERE paid_status = 'unpaid' AND stripe_checkout_session_id IS NOT NULL AND created_at >= v_wk AND created_at < v_now - interval '1 day'),
    'errors24h', (SELECT count(*) FROM public.client_errors WHERE created_at >= v_now - interval '1 day'),
    'events', (
      SELECT coalesce(jsonb_agg(e ORDER BY e->>'at' DESC), '[]'::jsonb) FROM (
        (SELECT jsonb_build_object('kind', 'signup', 'at', p.created_at,
                 'text', coalesce(nullif(p.nickname, ''), 'Someone') || ' joined') AS e
           FROM public.profiles p ORDER BY p.created_at DESC LIMIT 6)
        UNION ALL
        (SELECT jsonb_build_object('kind', 'application', 'at', a.submitted_at,
                 'text', 'Therapist application: ' || coalesce(nullif(a.full_name, ''), 'new applicant'))
           FROM public.therapist_applications a WHERE a.submitted_at IS NOT NULL ORDER BY a.submitted_at DESC LIMIT 4)
        UNION ALL
        (SELECT jsonb_build_object('kind', 'connection', 'at', tc.created_at,
                 'text', coalesce(nullif(c.nickname, ''), 'A client') || ' connected with ' || coalesce(nullif(t.public_display_name, ''), nullif(t.nickname, ''), 'a therapist'))
           FROM public.therapist_clients tc
           LEFT JOIN public.profiles c ON c.id = tc.client_user_id
           LEFT JOIN public.profiles t ON t.id = tc.therapist_user_id
          WHERE tc.client_user_id IS NOT NULL
          ORDER BY tc.created_at DESC LIMIT 4)
        UNION ALL
        (SELECT jsonb_build_object('kind', 'payment', 'at', sc.paid_at,
                 'text', 'Payment ' || upper(sc.currency) || ' ' || trim(to_char(sc.amount, 'FM999999990.00')))
           FROM public.session_charges sc WHERE sc.paid_status = 'paid' AND sc.paid_at IS NOT NULL
          ORDER BY sc.paid_at DESC LIMIT 4)
        UNION ALL
        (SELECT jsonb_build_object('kind', 'refund', 'at', sc.refunded_at,
                 'text', 'Refund ' || upper(sc.currency) || ' ' || trim(to_char(sc.amount, 'FM999999990.00')))
           FROM public.session_charges sc WHERE sc.refunded_at IS NOT NULL
          ORDER BY sc.refunded_at DESC LIMIT 3)
        UNION ALL
        (SELECT jsonb_build_object('kind', 'error', 'at', ce.created_at,
                 'text', 'Error on ' || coalesce(ce.pathname, 'a page'))
           FROM public.client_errors ce ORDER BY ce.created_at DESC LIMIT 3)
      ) s(e)
      WHERE e->>'at' IS NOT NULL
    )
  ) INTO v_result;

  -- Keep only the ten most recent events.
  v_result := jsonb_set(v_result, '{events}', coalesce((
    SELECT jsonb_agg(x) FROM (SELECT x FROM jsonb_array_elements(v_result->'events') x ORDER BY x->>'at' DESC LIMIT 10) y
  ), '[]'::jsonb));

  RETURN v_result;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.admin_founder_week() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_founder_week() TO authenticated;
