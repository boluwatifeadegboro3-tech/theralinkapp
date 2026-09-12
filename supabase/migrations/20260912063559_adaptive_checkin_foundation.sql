-- Foundation for the adaptive, dimensional check-in rebuild.
--
-- check_ins stays the identity + core-compatibility row everything else
-- already keys off (?entry=/?resume= merge, generate-focus-plan,
-- useJourneyData, the Growth page's ad hoc queries) — it only gets two
-- small, additive columns. Everything from the new 12-dimension taxonomy
-- (other than "what happened", already covered by existing free-text
-- columns) lives in the new check_in_dimensions table instead, so this
-- doesn't repeat the "bolt more nullable columns onto one row" pattern
-- that already left check_ins with overlapping reflection/reflection_text
-- and feeling_tags/mood_words pairs from an earlier unfinished migration.

ALTER TABLE public.check_ins
  ADD COLUMN IF NOT EXISTS needs_help_now text[],
  ADD COLUMN IF NOT EXISTS dimensions_version smallint NOT NULL DEFAULT 1;

COMMENT ON COLUMN public.check_ins.needs_help_now IS
  'What the user said they need right now (category 12) — a real column because it is the one signal that directly drives an action/route, unlike the other 11 dimension categories which live in check_in_dimensions.';
COMMENT ON COLUMN public.check_ins.dimensions_version IS
  'Escape hatch for future iteration of the check_in_dimensions shape without guessing a row''s era from mode/additional_notes.';

-- Longitudinal store for the 10 dimension categories that are neither
-- "what happened" (already check_ins' own free-text/voice/tag columns)
-- nor "what do you need" (check_ins.needs_help_now above). One row per
-- check-in per CATEGORY, not per individual sub-item — most longitudinal
-- queries ask "how has category X trended," not "how has sub-item Y
-- trended in isolation," and per-category rows keep that query cheap via
-- the (user_id, category, created_at) index below without recreating the
-- single-blob-per-row problem check_ins already has.
CREATE TABLE public.check_in_dimensions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  check_in_id uuid NOT NULL REFERENCES public.check_ins(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category text NOT NULL CHECK (category IN (
    'core_wellbeing', 'emotional_state', 'cognitive', 'energy_activation',
    'sleep_rest', 'functioning', 'social_relational', 'life_context',
    'physical', 'coping_behaviour'
  )),
  data jsonb NOT NULL,
  source text NOT NULL DEFAULT 'user_direct' CHECK (source IN (
    'user_direct', 'adaptive_followup', 'inferred_from_text'
  )),
  asked_reason text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_check_in_dimensions_checkin ON public.check_in_dimensions(check_in_id);
CREATE INDEX idx_check_in_dimensions_user_category_time
  ON public.check_in_dimensions(user_id, category, created_at DESC);

ALTER TABLE public.check_in_dimensions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own dimensions" ON public.check_in_dimensions
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Therapists get the same read access to dimension rows as they already
-- have to the parent check-in (per-entry share flag), never more.
CREATE POLICY "Therapists can view shared check-in dimensions" ON public.check_in_dimensions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.check_ins ci
      WHERE ci.id = check_in_dimensions.check_in_id
        AND ci.is_shared_with_therapist = true
        AND public.therapist_can_view_client(auth.uid(), ci.user_id)
    )
  );

COMMENT ON TABLE public.check_in_dimensions IS
  'Longitudinal per-check-in signal storage for the dimensional wellbeing model (core wellbeing, emotional state, cognitive, energy/activation, sleep, functioning, social/relational, life context, physical, coping/behaviour). Never collapsed into a single score — read as a time series per (user_id, category).';

-- Risk-flagging RPC for check-in free text, mirroring flag_client_message_risk
-- exactly (same SECURITY DEFINER shape, same ownership check). risk_flags has
-- no client INSERT policy (deliberately dropped in a prior migration —
-- "Safeguarding writes move server-side"), so this is the only way check-in
-- content can ever reach risk_flags. Plugs into the checkin_id FK column
-- that has existed on risk_flags since its original creation but has never
-- been populated by anything, and the existing on_risk_flag_created trigger
-- / therapist-notification path — no changes to either are needed or made.
CREATE OR REPLACE FUNCTION public.flag_checkin_risk(
  p_check_in_id uuid,
  p_terms text[],
  p_reason text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_owner uuid;
  v_terms text;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT user_id INTO v_owner FROM check_ins WHERE id = p_check_in_id;
  IF v_owner IS NULL OR v_owner <> auth.uid() THEN
    RAISE EXCEPTION 'Cannot flag a check-in you do not own';
  END IF;

  v_terms := array_to_string(COALESCE(p_terms, ARRAY[]::text[]), ', ');

  INSERT INTO risk_flags (user_id, checkin_id, reason, resolved)
  VALUES (
    auth.uid(),
    p_check_in_id,
    COALESCE(p_reason, 'Crisis language in check-in: ' || COALESCE(NULLIF(v_terms, ''), 'unspecified')),
    false
  );
END;
$$;

REVOKE ALL ON FUNCTION public.flag_checkin_risk(uuid, text[], text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.flag_checkin_risk(uuid, text[], text) TO authenticated;
