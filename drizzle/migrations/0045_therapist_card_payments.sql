CREATE TABLE public.therapist_payment_accounts (
  therapist_id uuid PRIMARY KEY,
  stripe_account_id text NOT NULL UNIQUE,
  charges_enabled boolean NOT NULL DEFAULT false,
  details_submitted boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.therapist_payment_accounts TO authenticated;
GRANT ALL ON public.therapist_payment_accounts TO service_role;
ALTER TABLE public.therapist_payment_accounts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Therapists view their own payment account"
  ON public.therapist_payment_accounts FOR SELECT TO authenticated
  USING (therapist_id = auth.uid());

ALTER TABLE public.session_charges
  ADD COLUMN IF NOT EXISTS paid_via text CHECK (paid_via IN ('card', 'manual')),
  ADD COLUMN IF NOT EXISTS paid_at timestamptz,
  ADD COLUMN IF NOT EXISTS stripe_checkout_session_id text;

CREATE OR REPLACE FUNCTION public.therapist_accepts_card_payments(_therapist_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.therapist_payment_accounts a
    WHERE a.therapist_id = _therapist_id
      AND a.charges_enabled
      AND EXISTS (
        SELECT 1 FROM public.session_charges c
        WHERE c.therapist_id = _therapist_id AND c.client_id = auth.uid()
      )
  )
$$;
REVOKE ALL ON FUNCTION public.therapist_accepts_card_payments(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.therapist_accepts_card_payments(uuid) TO authenticated;