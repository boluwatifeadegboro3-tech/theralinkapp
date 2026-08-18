CREATE OR REPLACE FUNCTION public.record_signup_attribution(
  _utm_source text, _utm_medium text, _utm_campaign text,
  _utm_content text, _utm_term text, _referrer text,
  _landing_path text, _source_label text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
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

  -- Mirror the derived source label onto the profile so the Founder
  -- source_breakdown resolves to a named source for every signed-up user.
  UPDATE public.profiles
    SET referral_source = _source_label
    WHERE id = _uid AND referral_source IS NULL;
END;
$function$;

-- Backfill existing profiles from captured attribution.
UPDATE public.profiles p
SET referral_source = sa.source_label
FROM public.signup_attributions sa
WHERE sa.user_id = p.id AND p.referral_source IS NULL;

-- Anyone still without a source is 'direct' (no referrer / direct visit).
UPDATE public.profiles
SET referral_source = 'direct'
WHERE referral_source IS NULL;