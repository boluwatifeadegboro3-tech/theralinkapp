
CREATE TABLE IF NOT EXISTS public.signup_attributions (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  provider TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_content TEXT,
  utm_term TEXT,
  referrer TEXT,
  landing_path TEXT,
  source_label TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.signup_attributions TO authenticated;
GRANT ALL ON public.signup_attributions TO service_role;

ALTER TABLE public.signup_attributions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert own attribution"
  ON public.signup_attributions FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can read all attributions"
  ON public.signup_attributions FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE INDEX IF NOT EXISTS signup_attributions_created_at_idx
  ON public.signup_attributions (created_at DESC);
CREATE INDEX IF NOT EXISTS signup_attributions_source_label_idx
  ON public.signup_attributions (source_label);

CREATE OR REPLACE FUNCTION public.record_signup_attribution(
  _utm_source TEXT,
  _utm_medium TEXT,
  _utm_campaign TEXT,
  _utm_content TEXT,
  _utm_term TEXT,
  _referrer TEXT,
  _landing_path TEXT,
  _source_label TEXT
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _uid UUID := auth.uid();
  _provider TEXT;
BEGIN
  IF _uid IS NULL THEN RETURN; END IF;
  SELECT COALESCE(raw_app_meta_data->>'provider', 'email')
    INTO _provider FROM auth.users WHERE id = _uid;

  INSERT INTO public.signup_attributions (
    user_id, provider, utm_source, utm_medium, utm_campaign,
    utm_content, utm_term, referrer, landing_path, source_label
  ) VALUES (
    _uid, _provider, _utm_source, _utm_medium, _utm_campaign,
    _utm_content, _utm_term, _referrer, _landing_path, _source_label
  )
  ON CONFLICT (user_id) DO NOTHING;
END;
$$;

GRANT EXECUTE ON FUNCTION public.record_signup_attribution(TEXT,TEXT,TEXT,TEXT,TEXT,TEXT,TEXT,TEXT) TO authenticated;
