
CREATE OR REPLACE FUNCTION public.founder_recent_signups(_limit int DEFAULT 100, _days int DEFAULT 30)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_rows jsonb;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  SELECT COALESCE(jsonb_agg(row_to_json(t) ORDER BY t.signed_up_at DESC), '[]'::jsonb)
  INTO v_rows
  FROM (
    SELECT
      p.id AS user_id,
      COALESCE(NULLIF(p.nickname,''), NULLIF(split_part(p.email,'@',1),''), 'Unknown') AS name,
      p.email,
      CASE
        WHEN p.intent_role = 'therapist' OR EXISTS (SELECT 1 FROM therapist_applications ta WHERE ta.user_id = p.id) THEN 'therapist'
        ELSE 'client'
      END AS role,
      COALESCE(sa.source_label, 'Direct / typed URL') AS source_label,
      sa.utm_source,
      sa.utm_campaign,
      sa.referrer,
      p.created_at AS signed_up_at
    FROM profiles p
    LEFT JOIN signup_attributions sa ON sa.user_id = p.id
    WHERE p.created_at >= (now() - make_interval(days => _days))
    ORDER BY p.created_at DESC
    LIMIT _limit
  ) t;

  RETURN v_rows;
END;
$$;

REVOKE ALL ON FUNCTION public.founder_recent_signups(int, int) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.founder_recent_signups(int, int) TO authenticated;
