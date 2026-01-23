-- Phase 1: Onboarding Assessment
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS baseline_assessment_completed boolean DEFAULT false;

-- Phase 2: Assessment Reminders
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS assessment_reminder_enabled boolean DEFAULT true;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS last_assessment_reminder timestamptz;

-- Phase 4: Enterprise - Link profiles to organizations
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS organization_id uuid REFERENCES public.organizations(id);

-- Phase 5: Therapist Marketplace extensions
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS therapist_bio text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS therapist_specialties text[];
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS therapist_hourly_rate integer;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS therapist_available boolean DEFAULT false;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS therapist_verified boolean DEFAULT false;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS therapist_avatar_url text;

-- Therapist reviews table
CREATE TABLE IF NOT EXISTS public.therapist_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reviewer_user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_text text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(therapist_user_id, reviewer_user_id)
);

-- Enable RLS on therapist_reviews
ALTER TABLE public.therapist_reviews ENABLE ROW LEVEL SECURITY;

-- RLS policies for therapist_reviews
CREATE POLICY "Anyone can view therapist reviews"
  ON public.therapist_reviews FOR SELECT
  USING (true);

CREATE POLICY "Users can create reviews for connected therapists"
  ON public.therapist_reviews FOR INSERT
  WITH CHECK (
    auth.uid() = reviewer_user_id AND
    EXISTS (
      SELECT 1 FROM therapist_clients
      WHERE therapist_clients.therapist_user_id = therapist_reviews.therapist_user_id
      AND therapist_clients.client_user_id = auth.uid()
      AND therapist_clients.status = 'active'
    )
  );

CREATE POLICY "Users can update own reviews"
  ON public.therapist_reviews FOR UPDATE
  USING (auth.uid() = reviewer_user_id);

CREATE POLICY "Users can delete own reviews"
  ON public.therapist_reviews FOR DELETE
  USING (auth.uid() = reviewer_user_id);

-- Index for faster therapist marketplace queries
CREATE INDEX IF NOT EXISTS idx_profiles_therapist_available ON public.profiles(therapist_available) WHERE therapist_available = true;
CREATE INDEX IF NOT EXISTS idx_profiles_organization ON public.profiles(organization_id);
CREATE INDEX IF NOT EXISTS idx_therapist_reviews_therapist ON public.therapist_reviews(therapist_user_id);