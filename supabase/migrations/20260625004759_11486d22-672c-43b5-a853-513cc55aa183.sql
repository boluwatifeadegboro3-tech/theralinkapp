
CREATE OR REPLACE FUNCTION public.seed_demo_client(p_therapist_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_first_id uuid;
  v_existing boolean;
  v_demo record;
BEGIN
  IF auth.uid() IS NULL OR auth.uid() <> p_therapist_id THEN
    RAISE EXCEPTION 'not authorised';
  END IF;

  SELECT has_demo_client INTO v_existing FROM profiles WHERE id = p_therapist_id;
  IF v_existing THEN
    SELECT id INTO v_first_id FROM external_clients
      WHERE therapist_user_id = p_therapist_id AND is_demo = true
      ORDER BY created_at ASC
      LIMIT 1;
    RETURN v_first_id;
  END IF;

  FOR v_demo IN
    SELECT * FROM (VALUES
      ('Sarah Chen (Demo)',  'Anxiety + work stress. Practising paced breathing between meetings.'),
      ('James Okafor (Demo)','Grief after losing his father six months ago. Building a daily ritual.'),
      ('Emma Vasquez (Demo)','Burnout recovery. Re-learning rest without guilt.')
    ) AS t(display_name, notes)
  LOOP
    INSERT INTO external_clients (therapist_user_id, display_name, email, notes, is_demo)
    VALUES (
      p_therapist_id,
      v_demo.display_name,
      'demo+' || lower(replace(split_part(v_demo.display_name, ' ', 1), ' ', '')) || '+' || p_therapist_id || '@theralinkapp.me',
      v_demo.notes,
      true
    )
    RETURNING id INTO v_first_id;
  END LOOP;

  UPDATE profiles SET has_demo_client = true WHERE id = p_therapist_id;
  RETURN v_first_id;
END;
$function$;
