-- Pilot access: an admin can give a therapist a paid plan (normally Pro) free
-- until a set date. The subscription check honours an active grant; when the
-- date passes the therapist returns to their own plan on the next check.
-- Safe to run more than once.

CREATE TABLE IF NOT EXISTS public.therapist_pilot_grants (
  therapist_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  tier text NOT NULL DEFAULT 'pro' CHECK (tier IN ('starter', 'pro')),
  ends_at timestamptz NOT NULL,
  note text,
  granted_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.therapist_pilot_grants ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins manage pilot grants" ON public.therapist_pilot_grants;
CREATE POLICY "Admins manage pilot grants" ON public.therapist_pilot_grants
  FOR ALL USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Therapists see their own pilot grant" ON public.therapist_pilot_grants;
CREATE POLICY "Therapists see their own pilot grant" ON public.therapist_pilot_grants
  FOR SELECT USING (therapist_id = auth.uid());

-- Every therapist, with their plan and any pilot grant. Admins only.
CREATE OR REPLACE FUNCTION public.admin_list_pilot_therapists()
RETURNS TABLE (therapist_id uuid, name text, email text, tier text, pilot_tier text, pilot_ends_at timestamptz, pilot_note text)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Only admins can view pilot access' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
    SELECT p.id,
           COALESCE(NULLIF(p.public_display_name, ''), NULLIF(p.nickname, ''), p.email)::text,
           p.email::text,
           COALESCE(s.tier, 'free')::text,
           g.tier::text,
           g.ends_at,
           g.note::text
      FROM public.user_roles r
      JOIN public.profiles p ON p.id = r.user_id
      LEFT JOIN public.therapist_subscriptions s ON s.therapist_id = p.id
      LEFT JOIN public.therapist_pilot_grants g ON g.therapist_id = p.id
     WHERE r.role = 'therapist'
     ORDER BY 2;
END;
$$;

-- Give (or extend) pilot access until p_ends_at, or end it when p_ends_at is null.
-- Takes effect straight away: the stored plan and client locks are updated now.
CREATE OR REPLACE FUNCTION public.admin_set_pilot_access(p_therapist_id uuid, p_ends_at timestamptz, p_tier text DEFAULT 'pro', p_note text DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_has_stripe boolean;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Only admins can change pilot access' USING ERRCODE = '42501';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = p_therapist_id AND role = 'therapist') THEN
    RAISE EXCEPTION 'That account is not a therapist';
  END IF;

  IF p_ends_at IS NULL OR p_ends_at <= now() THEN
    DELETE FROM public.therapist_pilot_grants WHERE therapist_id = p_therapist_id;
    -- Without a Stripe subscription they go back to Free now; with one, the
    -- next subscription check restores their paid plan.
    SELECT stripe_subscription_id IS NOT NULL INTO v_has_stripe
      FROM public.therapist_subscriptions WHERE therapist_id = p_therapist_id;
    IF NOT COALESCE(v_has_stripe, false) THEN
      INSERT INTO public.therapist_subscriptions (therapist_id, tier, client_limit, status)
      VALUES (p_therapist_id, 'free', 3, 'active')
      ON CONFLICT (therapist_id) DO UPDATE SET tier = 'free', client_limit = 3, status = 'active';
    END IF;
  ELSE
    IF p_tier NOT IN ('starter', 'pro') THEN
      RAISE EXCEPTION 'Pilot plan must be starter or pro';
    END IF;
    INSERT INTO public.therapist_pilot_grants (therapist_id, tier, ends_at, note, granted_by)
    VALUES (p_therapist_id, p_tier, p_ends_at, p_note, auth.uid())
    ON CONFLICT (therapist_id) DO UPDATE
      SET tier = EXCLUDED.tier, ends_at = EXCLUDED.ends_at, note = EXCLUDED.note,
          granted_by = EXCLUDED.granted_by, updated_at = now();
    INSERT INTO public.therapist_subscriptions (therapist_id, tier, client_limit, status)
    VALUES (p_therapist_id, p_tier, CASE WHEN p_tier = 'pro' THEN 999999 ELSE 10 END, 'active')
    ON CONFLICT (therapist_id) DO UPDATE
      SET tier = EXCLUDED.tier, client_limit = EXCLUDED.client_limit, status = 'active';
  END IF;

  PERFORM public.enforce_therapist_billing_lock(p_therapist_id);
END;
$$;

REVOKE ALL ON FUNCTION public.admin_list_pilot_therapists() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_set_pilot_access(uuid, timestamptz, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_list_pilot_therapists() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_set_pilot_access(uuid, timestamptz, text, text) TO authenticated;
