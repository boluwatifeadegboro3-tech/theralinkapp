-- PRIVACY FIX: what a therapist writes about a client for themselves (private
-- notes, goals, milestones, the name they gave the client, a saved session
-- brief) was kept in therapist_clients.settings. The client is allowed to read
-- their own therapist_clients row, so their account could read it too.
--
-- It moves to its own table that only the therapist can read. Everything else
-- in settings (invited_by_client, sharing_agreement_id, ...) stays: server
-- rules depend on it.
--
-- Safe to run more than once, and safe while older copies of the app are still
-- open: a trigger moves anything they write to the old place.

CREATE TABLE IF NOT EXISTS public.therapist_client_private_details (
  therapist_client_id uuid PRIMARY KEY REFERENCES public.therapist_clients(id) ON DELETE CASCADE,
  details jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(details) = 'object'),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.therapist_client_private_details ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.therapist_client_private_details FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.therapist_client_private_details TO authenticated;
GRANT ALL ON public.therapist_client_private_details TO service_role;

DROP POLICY IF EXISTS "Only the therapist reads private client details" ON public.therapist_client_private_details;
CREATE POLICY "Only the therapist reads private client details"
  ON public.therapist_client_private_details FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.id = therapist_client_private_details.therapist_client_id
      AND tc.therapist_user_id = (SELECT auth.uid())
  ));

-- The only way the app writes. Only the parts sent are replaced, in one step,
-- so saving goals can never erase the notes or the name.
CREATE OR REPLACE FUNCTION public.save_therapist_client_private_details(p_therapist_client_id uuid, p_changes jsonb)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.id = p_therapist_client_id AND tc.therapist_user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Not your client' USING ERRCODE = '42501';
  END IF;
  IF p_changes IS NULL OR jsonb_typeof(p_changes) <> 'object'
     OR EXISTS (SELECT 1 FROM jsonb_object_keys(p_changes) k
                WHERE k NOT IN ('goals', 'milestones', 'observations', 'custom_label')) THEN
    RAISE EXCEPTION 'Unknown private detail' USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.therapist_client_private_details AS d (therapist_client_id, details)
  VALUES (p_therapist_client_id, p_changes)
  ON CONFLICT (therapist_client_id) DO UPDATE
    SET details = d.details || EXCLUDED.details, updated_at = now();
END;
$$;
REVOKE ALL ON FUNCTION public.save_therapist_client_private_details(uuid, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_therapist_client_private_details(uuid, jsonb) TO authenticated;

-- Takes private details written to the old place, keeps them in the new one and
-- returns what may stay. An older app that opened after the move sees blanks,
-- so blanks never replace saved writing, and different writing is kept as well.
CREATE OR REPLACE FUNCTION public.take_private_client_details(p_id uuid, p_settings jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_private text[] := ARRAY['goals', 'milestones', 'observations', 'custom_label', 'lastPrepSummary'];
  v_had jsonb;
  v_key text;
  v_new jsonb;
  v_old jsonb;
BEGIN
  INSERT INTO public.therapist_client_private_details (therapist_client_id)
  VALUES (p_id) ON CONFLICT (therapist_client_id) DO NOTHING;
  SELECT details INTO v_had FROM public.therapist_client_private_details
  WHERE therapist_client_id = p_id FOR UPDATE;

  FOREACH v_key IN ARRAY v_private LOOP
    v_new := p_settings -> v_key;
    v_old := v_had -> v_key;
    CONTINUE WHEN v_new IS NULL OR v_new IN ('null'::jsonb, '[]'::jsonb, '""'::jsonb) OR v_new = v_old;

    IF v_key = 'observations' AND jsonb_typeof(v_new) = 'string' AND jsonb_typeof(v_old) = 'string'
       AND btrim(v_old #>> '{}') <> '' AND position((v_old #>> '{}') IN (v_new #>> '{}')) = 0 THEN
      v_new := to_jsonb((v_old #>> '{}') || E'\n\n' || (v_new #>> '{}'));
    ELSIF v_key IN ('goals', 'milestones') AND jsonb_typeof(v_new) = 'array' AND jsonb_typeof(v_old) = 'array' THEN
      SELECT v_old || COALESCE(jsonb_agg(item), '[]'::jsonb) INTO v_new
      FROM jsonb_array_elements(v_new) item WHERE NOT v_old @> jsonb_build_array(item);
    END IF;
    v_had := jsonb_set(v_had, ARRAY[v_key], v_new);
  END LOOP;

  UPDATE public.therapist_client_private_details SET details = v_had, updated_at = now()
  WHERE therapist_client_id = p_id AND details IS DISTINCT FROM v_had;
  RETURN p_settings - v_private;
END;
$$;
REVOKE ALL ON FUNCTION public.take_private_client_details(uuid, jsonb) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.keep_private_client_details_apart()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF jsonb_typeof(NEW.settings) = 'object'
     AND NEW.settings ?| ARRAY['goals', 'milestones', 'observations', 'custom_label', 'lastPrepSummary'] THEN
    IF TG_OP = 'UPDATE' THEN
      NEW.settings := public.take_private_client_details(NEW.id, NEW.settings);
    ELSE
      -- The details row needs the connection to exist first, so on insert this
      -- runs afterwards; the update below then goes through the branch above.
      UPDATE public.therapist_clients SET settings = NEW.settings WHERE id = NEW.id;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.keep_private_client_details_apart() FROM PUBLIC, anon, authenticated;

-- Named to run after the guards that check who may change the row.
DROP TRIGGER IF EXISTS zz_keep_private_client_details_apart ON public.therapist_clients;
CREATE TRIGGER zz_keep_private_client_details_apart
  BEFORE UPDATE OF settings ON public.therapist_clients
  FOR EACH ROW EXECUTE FUNCTION public.keep_private_client_details_apart();
DROP TRIGGER IF EXISTS zz_keep_private_client_details_apart_new ON public.therapist_clients;
CREATE TRIGGER zz_keep_private_client_details_apart_new
  AFTER INSERT ON public.therapist_clients
  FOR EACH ROW EXECUTE FUNCTION public.keep_private_client_details_apart();

-- Move what is already there.
UPDATE public.therapist_clients SET settings = settings
WHERE jsonb_typeof(settings) = 'object'
  AND settings ?| ARRAY['goals', 'milestones', 'observations', 'custom_label', 'lastPrepSummary'];
