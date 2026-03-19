CREATE OR REPLACE FUNCTION public.get_client_tool_usage_for_therapist(
  p_therapist_id uuid,
  p_client_id uuid
)
RETURNS TABLE(
  tool_type text,
  usage_count bigint,
  last_used timestamp with time zone
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM therapist_clients
    WHERE therapist_user_id = p_therapist_id
    AND client_user_id = p_client_id
    AND status = 'active'
  ) THEN
    RAISE EXCEPTION 'Unauthorized: No active therapist-client relationship';
  END IF;

  INSERT INTO audit_logs (table_name, operation, record_id, user_id, details)
  VALUES (
    'user_tool_entries',
    'THERAPIST_VIEW',
    p_client_id,
    p_therapist_id,
    jsonb_build_object(
      'access_type', 'therapist_client_view',
      'client_id', p_client_id,
      'data_type', 'tool_usage_summary',
      'timestamp', now()
    )
  );

  RETURN QUERY
  SELECT
    ute.tool_type,
    COUNT(*)::bigint AS usage_count,
    MAX(ute.created_at) AS last_used
  FROM user_tool_entries ute
  WHERE ute.user_id = p_client_id
  GROUP BY ute.tool_type
  ORDER BY usage_count DESC;
END;
$$;