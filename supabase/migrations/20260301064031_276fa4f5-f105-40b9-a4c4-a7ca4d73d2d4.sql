
-- Feature 2: Add unsubscribe column to profiles
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS reengagement_email_unsubscribed boolean DEFAULT false;

-- Feature 3: Create user_feature_grants table
CREATE TABLE IF NOT EXISTS public.user_feature_grants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  granted_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  grant_type text NOT NULL DEFAULT 'premium',
  note text,
  expires_at timestamptz,
  created_at timestamptz DEFAULT now(),
  UNIQUE (user_id, grant_type)
);

ALTER TABLE public.user_feature_grants ENABLE ROW LEVEL SECURITY;

-- Admins can manage all grants
CREATE POLICY "Admins can manage feature grants"
ON public.user_feature_grants FOR ALL
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Users can read their own grants
CREATE POLICY "Users can view own grants"
ON public.user_feature_grants FOR SELECT
USING (auth.uid() = user_id);
