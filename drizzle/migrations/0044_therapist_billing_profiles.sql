CREATE TABLE public.therapist_billing_profiles (
  therapist_id uuid PRIMARY KEY,
  practice_name text CHECK (char_length(practice_name) <= 200),
  npi text CHECK (npi IS NULL OR npi ~ '^\d{10}$'),
  license_number text CHECK (char_length(license_number) <= 200),
  license_state text CHECK (char_length(license_state) <= 200),
  taxonomy_code text CHECK (char_length(taxonomy_code) <= 200),
  practice_address text CHECK (char_length(practice_address) <= 200),
  practice_phone text CHECK (char_length(practice_phone) <= 200),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.therapist_billing_profiles TO authenticated;
GRANT ALL ON public.therapist_billing_profiles TO service_role;
ALTER TABLE public.therapist_billing_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Therapist manages own billing details" ON public.therapist_billing_profiles
  FOR ALL TO authenticated USING (therapist_id = auth.uid()) WITH CHECK (therapist_id = auth.uid());
CREATE POLICY "Charged clients read billing details" ON public.therapist_billing_profiles
  FOR SELECT TO authenticated USING (EXISTS (
    SELECT 1 FROM public.session_charges sc
    WHERE sc.therapist_id = therapist_billing_profiles.therapist_id AND sc.client_id = auth.uid()));
CREATE TRIGGER trg_therapist_billing_profiles_updated
  BEFORE UPDATE ON public.therapist_billing_profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();