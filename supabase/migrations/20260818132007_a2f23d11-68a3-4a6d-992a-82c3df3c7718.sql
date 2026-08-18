UPDATE public.profiles p
SET referral_source = COALESCE(sa.source_label, 'direct')
FROM public.signup_attributions sa
WHERE sa.user_id = p.id
  AND p.referral_source ILIKE 'other';

UPDATE public.profiles
SET referral_source = 'direct'
WHERE referral_source ILIKE 'other';