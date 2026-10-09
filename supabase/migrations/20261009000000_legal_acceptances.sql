-- Records which version of the client Terms/Privacy/AUP bundle or the
-- therapist agreement a user actually accepted, and when. The signup UIs
-- already gate submission on checking these boxes (Auth.tsx's
-- agree-to-terms checkbox, TherapistSignup.tsx's step-4 agreement
-- checklist) — this table is what was missing: a durable, queryable record
-- of that acceptance for compliance purposes. Append-only by design: no
-- UPDATE/DELETE policy, since a compliance log must not be editable by the
-- person it's about.
CREATE TABLE public.legal_acceptances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('client_terms', 'therapist_agreement')),
  version text NOT NULL,
  accepted_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_legal_acceptances_user ON public.legal_acceptances (user_id);

ALTER TABLE public.legal_acceptances ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own legal acceptances"
ON public.legal_acceptances FOR SELECT
USING (user_id = auth.uid());

CREATE POLICY "Users can record own legal acceptances"
ON public.legal_acceptances FOR INSERT
WITH CHECK (user_id = auth.uid());
