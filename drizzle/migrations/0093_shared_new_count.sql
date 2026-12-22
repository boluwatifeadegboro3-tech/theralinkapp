-- "New" on a therapist's Shared tab.
--
-- Remembers when a therapist last opened a person's Shared tab, and counts
-- what that person shared since then (from when they connected, the first
-- time). The count reads no content and is not an audit-logged view.

CREATE TABLE IF NOT EXISTS public.therapist_shared_seen (
  therapist_id uuid NOT NULL,
  client_id uuid NOT NULL,
  seen_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (therapist_id, client_id)
);
ALTER TABLE public.therapist_shared_seen ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Therapists read their own seen marks" ON public.therapist_shared_seen;
CREATE POLICY "Therapists read their own seen marks" ON public.therapist_shared_seen
  FOR SELECT TO authenticated USING (therapist_id = auth.uid());

-- Writes go through mark_client_shared_seen, which checks the connection.
REVOKE INSERT, UPDATE, DELETE ON public.therapist_shared_seen FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.count_new_shared_entries_for_therapist(p_client_id uuid)
RETURNS integer
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  _connected_at timestamptz;
  _since timestamptz;
  _n integer;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
  END IF;

  SELECT tc.connected_at INTO _connected_at
  FROM therapist_clients tc
  WHERE tc.therapist_user_id = auth.uid()
    AND tc.client_user_id = p_client_id
    AND tc.status = 'active'
  ORDER BY tc.connected_at DESC NULLS LAST
  LIMIT 1;
  IF NOT FOUND THEN
    RETURN 0;
  END IF;

  SELECT s.seen_at INTO _since
  FROM therapist_shared_seen s
  WHERE s.therapist_id = auth.uid() AND s.client_id = p_client_id;
  _since := COALESCE(_since, _connected_at, '-infinity'::timestamptz);

  SELECT
    (SELECT count(*) FROM check_ins ci
       WHERE ci.user_id = p_client_id AND ci.is_shared_with_therapist = true AND ci.created_at > _since)
  + (SELECT count(*) FROM user_tool_entries ute
       WHERE ute.user_id = p_client_id AND ute.is_shared_with_therapist = true
         AND ute.completed_at IS NOT NULL AND ute.dismissed_at IS NULL AND ute.created_at > _since)
  + (SELECT count(*) FROM captured_moments cm
       WHERE cm.user_id = p_client_id AND cm.is_shared_with_therapist = true
         AND COALESCE(NULLIF(btrim(cm.text), ''), cm.audio_transcript) IS NOT NULL AND cm.created_at > _since)
  INTO _n;
  RETURN COALESCE(_n, 0);
END;
$function$;
REVOKE ALL ON FUNCTION public.count_new_shared_entries_for_therapist(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.count_new_shared_entries_for_therapist(uuid) TO authenticated;

-- Marks the Shared tab as seen now. Returns the previous mark (or the
-- connection time the first time), so the screen knows which entries are new.
CREATE OR REPLACE FUNCTION public.mark_client_shared_seen(p_client_id uuid)
RETURNS timestamptz
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  _connected_at timestamptz;
  _prev timestamptz;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
  END IF;

  SELECT tc.connected_at INTO _connected_at
  FROM therapist_clients tc
  WHERE tc.therapist_user_id = auth.uid()
    AND tc.client_user_id = p_client_id
    AND tc.status = 'active'
  ORDER BY tc.connected_at DESC NULLS LAST
  LIMIT 1;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Unauthorized: No active therapist-client relationship' USING ERRCODE = '42501';
  END IF;

  SELECT s.seen_at INTO _prev
  FROM therapist_shared_seen s
  WHERE s.therapist_id = auth.uid() AND s.client_id = p_client_id;

  INSERT INTO therapist_shared_seen (therapist_id, client_id, seen_at)
  VALUES (auth.uid(), p_client_id, now())
  ON CONFLICT (therapist_id, client_id) DO UPDATE SET seen_at = EXCLUDED.seen_at;

  RETURN COALESCE(_prev, _connected_at);
END;
$function$;
REVOKE ALL ON FUNCTION public.mark_client_shared_seen(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.mark_client_shared_seen(uuid) TO authenticated;
