
-- 1. shared_item_views
CREATE TABLE public.shared_item_views (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  item_type TEXT NOT NULL CHECK (item_type IN ('check_in','journal','assessment','moment')),
  item_id UUID NOT NULL,
  client_id UUID NOT NULL,
  therapist_id UUID NOT NULL,
  viewed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (item_type, item_id, therapist_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.shared_item_views TO authenticated;
GRANT ALL ON public.shared_item_views TO service_role;
ALTER TABLE public.shared_item_views ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Client reads own receipts"
  ON public.shared_item_views FOR SELECT TO authenticated
  USING (auth.uid() = client_id);

CREATE POLICY "Therapist reads receipts for connected clients"
  ON public.shared_item_views FOR SELECT TO authenticated
  USING (auth.uid() = therapist_id AND public.therapist_can_view_client(auth.uid(), client_id));

CREATE POLICY "Therapist inserts own receipts"
  ON public.shared_item_views FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = therapist_id AND public.therapist_can_view_client(auth.uid(), client_id));

CREATE INDEX idx_shared_item_views_client ON public.shared_item_views(client_id, viewed_at DESC);
CREATE INDEX idx_shared_item_views_therapist ON public.shared_item_views(therapist_id, viewed_at DESC);

-- 2. time_saved_events
CREATE TABLE public.time_saved_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  therapist_id UUID NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('note_draft','digest_read','assessment_autoscored','suggestion_sent','recap_generated','soap_draft')),
  seconds_saved INTEGER NOT NULL DEFAULT 0 CHECK (seconds_saved >= 0 AND seconds_saved <= 7200),
  reference_id UUID NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.time_saved_events TO authenticated;
GRANT ALL ON public.time_saved_events TO service_role;
ALTER TABLE public.time_saved_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Therapist reads own time saved"
  ON public.time_saved_events FOR SELECT TO authenticated
  USING (auth.uid() = therapist_id);

CREATE POLICY "Therapist inserts own time saved"
  ON public.time_saved_events FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = therapist_id);

CREATE INDEX idx_time_saved_therapist ON public.time_saved_events(therapist_id, created_at DESC);

-- 3. therapist_referrals
CREATE TABLE public.therapist_referrals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  referrer_id UUID NOT NULL,
  invite_code TEXT NOT NULL UNIQUE,
  invitee_email TEXT NULL,
  invitee_user_id UUID NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','redeemed','expired')),
  redeemed_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.therapist_referrals TO authenticated;
GRANT ALL ON public.therapist_referrals TO service_role;
ALTER TABLE public.therapist_referrals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Referrer reads own referrals"
  ON public.therapist_referrals FOR SELECT TO authenticated
  USING (auth.uid() = referrer_id);

CREATE POLICY "Referrer creates own referrals"
  ON public.therapist_referrals FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = referrer_id);

CREATE POLICY "Referrer updates own referrals"
  ON public.therapist_referrals FOR UPDATE TO authenticated
  USING (auth.uid() = referrer_id) WITH CHECK (auth.uid() = referrer_id);

CREATE INDEX idx_therapist_referrals_referrer ON public.therapist_referrals(referrer_id, created_at DESC);

CREATE TRIGGER trg_therapist_referrals_updated
  BEFORE UPDATE ON public.therapist_referrals
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 4. weekly_recaps
CREATE TABLE public.weekly_recaps (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id UUID NOT NULL,
  week_start DATE NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  therapist_summary TEXT NULL,
  delivered_email_at TIMESTAMPTZ NULL,
  dismissed_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (client_id, week_start)
);
GRANT SELECT, UPDATE ON public.weekly_recaps TO authenticated;
GRANT ALL ON public.weekly_recaps TO service_role;
ALTER TABLE public.weekly_recaps ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Client reads own recaps"
  ON public.weekly_recaps FOR SELECT TO authenticated
  USING (auth.uid() = client_id);

CREATE POLICY "Client updates own recap (dismiss)"
  ON public.weekly_recaps FOR UPDATE TO authenticated
  USING (auth.uid() = client_id) WITH CHECK (auth.uid() = client_id);

CREATE POLICY "Therapist reads recaps for connected clients"
  ON public.weekly_recaps FOR SELECT TO authenticated
  USING (public.therapist_can_view_client(auth.uid(), client_id));

CREATE INDEX idx_weekly_recaps_client ON public.weekly_recaps(client_id, week_start DESC);

CREATE TRIGGER trg_weekly_recaps_updated
  BEFORE UPDATE ON public.weekly_recaps
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 5. Extend therapist_assignments
ALTER TABLE public.therapist_assignments
  ADD COLUMN IF NOT EXISTS suggestion_type TEXT NULL CHECK (suggestion_type IN ('companion','skill','journal_prompt','track','assessment')),
  ADD COLUMN IF NOT EXISTS personal_note TEXT NULL CHECK (personal_note IS NULL OR length(personal_note) <= 280),
  ADD COLUMN IF NOT EXISTS suggestion_target TEXT NULL;

-- 6. Extend profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS focus_recheck_completed_at TIMESTAMPTZ NULL,
  ADD COLUMN IF NOT EXISTS evening_ritual_time TIME NULL DEFAULT '21:00';
