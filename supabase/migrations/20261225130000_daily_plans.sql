-- Daily plans ("Work on it" in the Library): a personal day-by-day plan for
-- one topic. The plan text lives in the app; the database keeps only each
-- person's answers from set-up and what they ticked or wrote each day.
-- Private to the person: therapists and other accounts cannot read it.
-- Safe to run more than once.

CREATE TABLE IF NOT EXISTS public.user_daily_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  area text NOT NULL CHECK (char_length(area) BETWEEN 1 AND 80),
  answers jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'finished')),
  started_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, area)
);

-- One active plan per person, so Home always shows a single plan card.
CREATE UNIQUE INDEX IF NOT EXISTS user_daily_plans_one_active
  ON public.user_daily_plans (user_id) WHERE status = 'active';

CREATE TABLE IF NOT EXISTS public.user_daily_plan_days (
  plan_id uuid NOT NULL REFERENCES public.user_daily_plans(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  day_number integer NOT NULL CHECK (day_number BETWEEN 1 AND 60),
  done_steps text[] NOT NULL DEFAULT '{}',
  evening_note text CHECK (evening_note IS NULL OR char_length(evening_note) <= 2000),
  first_done_on date,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (plan_id, day_number)
);

ALTER TABLE public.user_daily_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_daily_plan_days ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Own daily plans" ON public.user_daily_plans;
CREATE POLICY "Own daily plans" ON public.user_daily_plans
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Own daily plan days" ON public.user_daily_plan_days;
CREATE POLICY "Own daily plan days" ON public.user_daily_plan_days
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (
    user_id = auth.uid()
    AND EXISTS (SELECT 1 FROM public.user_daily_plans p WHERE p.id = plan_id AND p.user_id = auth.uid())
  );

-- Starting or resuming a plan pauses any other active plan, so every screen
-- gets the one-active-plan rule without its own check.
CREATE OR REPLACE FUNCTION public.pause_other_daily_plans()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status = 'active' THEN
    UPDATE public.user_daily_plans
       SET status = 'paused', updated_at = now()
     WHERE user_id = NEW.user_id AND id <> NEW.id AND status = 'active';
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS pause_other_daily_plans ON public.user_daily_plans;
CREATE TRIGGER pause_other_daily_plans
  BEFORE INSERT OR UPDATE OF status ON public.user_daily_plans
  FOR EACH ROW EXECUTE FUNCTION public.pause_other_daily_plans();

GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_daily_plans TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_daily_plan_days TO authenticated;
