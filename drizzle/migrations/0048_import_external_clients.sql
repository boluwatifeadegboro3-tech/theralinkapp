CREATE OR REPLACE FUNCTION public.import_external_clients(_rows jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _uid uuid := auth.uid();
  _row jsonb;
  _name text; _email text; _phone text; _notes text;
  _ext_id uuid;
  _created int := 0; _skipped int := 0;
BEGIN
  IF _uid IS NULL OR NOT (public.has_role(_uid,'therapist') OR public.has_role(_uid,'admin')) THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
  IF jsonb_typeof(_rows) <> 'array' OR jsonb_array_length(_rows) > 500 THEN
    RAISE EXCEPTION 'too_many_rows';
  END IF;
  FOR _row IN SELECT * FROM jsonb_array_elements(_rows) LOOP
    _name := left(btrim(coalesce(_row->>'name','')), 120);
    _email := nullif(lower(left(btrim(coalesce(_row->>'email','')), 254)), '');
    _phone := nullif(left(btrim(coalesce(_row->>'phone','')), 40), '');
    _notes := nullif(left(btrim(coalesce(_row->>'notes','')), 2000), '');
    IF _name = '' OR (_email IS NOT NULL AND _email !~ '^[^\s@]+@[^\s@]+\.[^\s@]+$') THEN
      _skipped := _skipped + 1; CONTINUE;
    END IF;
    IF EXISTS (
      SELECT 1 FROM public.external_clients e
      WHERE e.therapist_user_id = _uid
        AND ((_email IS NOT NULL AND lower(e.email) = _email)
          OR (_email IS NULL AND e.email IS NULL AND lower(e.display_name) = lower(_name)))
    ) THEN
      _skipped := _skipped + 1; CONTINUE;
    END IF;
    INSERT INTO public.external_clients (therapist_user_id, display_name, email, phone, notes)
    VALUES (_uid, _name, _email, _phone, _notes) RETURNING id INTO _ext_id;
    INSERT INTO public.therapist_clients (therapist_user_id, external_client_id, status, connected_at)
    VALUES (_uid, _ext_id, 'active', now());
    _created := _created + 1;
  END LOOP;
  RETURN jsonb_build_object('created', _created, 'skipped', _skipped);
END;
$$;
REVOKE EXECUTE ON FUNCTION public.import_external_clients(jsonb) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.import_external_clients(jsonb) TO authenticated, service_role;