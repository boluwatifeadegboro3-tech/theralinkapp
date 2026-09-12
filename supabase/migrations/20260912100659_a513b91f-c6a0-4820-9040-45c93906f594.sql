CREATE TABLE IF NOT EXISTS public.check_in_dimensions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  check_in_id uuid REFERENCES public.check_ins(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  category text NOT NULL,
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  source text NOT NULL DEFAULT 'user_direct',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS check_in_dimensions_user_created_idx
  ON public.check_in_dimensions (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS check_in_dimensions_checkin_idx
  ON public.check_in_dimensions (check_in_id);
CREATE INDEX IF NOT EXISTS check_in_dimensions_user_category_idx
  ON public.check_in_dimensions (user_id, category, created_at DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.check_in_dimensions TO authenticated;
GRANT ALL ON public.check_in_dimensions TO service_role;

ALTER TABLE public.check_in_dimensions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage their own check-in dimensions"
  ON public.check_in_dimensions
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

DROP TRIGGER IF EXISTS update_check_in_dimensions_updated_at ON public.check_in_dimensions;
CREATE TRIGGER update_check_in_dimensions_updated_at
  BEFORE UPDATE ON public.check_in_dimensions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE OR REPLACE FUNCTION public.flag_checkin_risk(
  p_check_in_id uuid,
  p_terms text[] DEFAULT NULL,
  p_reason text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_owner uuid;
  v_reason text;
  v_id uuid;
BEGIN
  SELECT user_id INTO v_owner FROM public.check_ins WHERE id = p_check_in_id;
  IF v_owner IS NULL OR v_owner <> auth.uid() THEN
    RAISE EXCEPTION 'not authorised for this check-in';
  END IF;

  v_reason := COALESCE(
    NULLIF(btrim(p_reason), ''),
    'Crisis language detected in check-in'
      || CASE WHEN p_terms IS NOT NULL AND array_length(p_terms, 1) > 0
              THEN ': ' || array_to_string(p_terms, ', ')
              ELSE '' END
  );

  INSERT INTO public.risk_flags (user_id, checkin_id, reason, resolved)
  VALUES (v_owner, p_check_in_id, left(v_reason, 500), false)
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$$;

REVOKE ALL ON FUNCTION public.flag_checkin_risk(uuid, text[], text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.flag_checkin_risk(uuid, text[], text) TO authenticated;