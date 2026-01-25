-- Create a function to batch all dashboard data in a single query
CREATE OR REPLACE FUNCTION public.get_dashboard_data(p_user_id uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result json;
  seven_days_ago timestamptz := now() - interval '7 days';
  fourteen_days_ago timestamptz := now() - interval '14 days';
BEGIN
  SELECT json_build_object(
    'checkIns', (
      SELECT COALESCE(json_agg(row_to_json(ci) ORDER BY ci.created_at ASC), '[]'::json)
      FROM (
        SELECT id, mood_int, stress_int, created_at, reflection_text, feeling_tags
        FROM check_ins
        WHERE user_id = p_user_id
        AND created_at >= seven_days_ago
      ) ci
    ),
    'previousWeekCheckIns', (
      SELECT COALESCE(json_agg(row_to_json(pci) ORDER BY pci.created_at ASC), '[]'::json)
      FROM (
        SELECT id, mood_int, stress_int, created_at, reflection_text, feeling_tags
        FROM check_ins
        WHERE user_id = p_user_id
        AND created_at >= fourteen_days_ago
        AND created_at < seven_days_ago
      ) pci
    ),
    'tracks', (
      SELECT COALESCE(json_agg(row_to_json(t) ORDER BY t.name), '[]'::json)
      FROM (
        SELECT id, name, description, icon
        FROM tracks
      ) t
    ),
    'modules', (
      SELECT COALESCE(json_agg(row_to_json(m) ORDER BY m.order_index), '[]'::json)
      FROM (
        SELECT id, track_id, title, order_index
        FROM modules
        WHERE status = 'published'
      ) m
    ),
    'completions', (
      SELECT COALESCE(json_agg(row_to_json(mc)), '[]'::json)
      FROM (
        SELECT module_id, completed_at
        FROM module_completions
        WHERE user_id = p_user_id
      ) mc
    ),
    'activeTrackProgress', (
      SELECT row_to_json(utp)
      FROM (
        SELECT track_id, is_active
        FROM user_track_progress
        WHERE user_id = p_user_id
        AND is_active = true
        LIMIT 1
      ) utp
    ),
    'hasRiskFlag', (
      SELECT EXISTS (
        SELECT 1 FROM risk_flags
        WHERE user_id = p_user_id
        AND resolved = false
      )
    )
  ) INTO result;
  
  RETURN result;
END;
$$;