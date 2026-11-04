-- Per-user state for Library guides: which guides someone has bookmarked
-- and when they last viewed each one. Guide content itself stays in the
-- static LIBRARY_GUIDES config (src/config/libraryGuides.ts) -- it's
-- read synchronously by the Moment-to-Toolkit/Library recommendation
-- engine (src/lib/momentRecommendations.ts) and has no per-user mutation
-- of its own, so moving it into the database would create a second
-- source of truth for the same content without adding anything a user
-- can actually do. Bookmarking and recently-viewed are real per-user
-- interactions, so they get a real table. The `resources` table (crisis
-- line directory: country/phone/url) is a different shape entirely and
-- not reusable here.
CREATE TABLE public.user_library_guide_state (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  guide_id text NOT NULL,
  bookmarked boolean NOT NULL DEFAULT false,
  last_viewed_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now(),
  UNIQUE(user_id, guide_id)
);

ALTER TABLE public.user_library_guide_state ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own library guide state"
  ON public.user_library_guide_state
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX user_library_guide_state_recently_viewed_idx
  ON public.user_library_guide_state (user_id, last_viewed_at DESC)
  WHERE last_viewed_at IS NOT NULL;
