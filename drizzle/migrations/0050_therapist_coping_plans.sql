CREATE TABLE public.therapist_coping_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_user_id uuid NOT NULL,
  client_user_id uuid NOT NULL,
  warning_signs text,
  coping_steps text,
  calming_places text,
  people_to_contact text,
  reasons_to_keep_going text,
  professional_contacts text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (therapist_user_id, client_user_id)
);
CREATE INDEX therapist_coping_plans_client_idx ON public.therapist_coping_plans (client_user_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.therapist_coping_plans TO authenticated;
GRANT ALL ON public.therapist_coping_plans TO service_role;
ALTER TABLE public.therapist_coping_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Therapist or client can read plan" ON public.therapist_coping_plans FOR SELECT TO authenticated
USING (client_user_id = (select auth.uid()) OR therapist_user_id = (select auth.uid()));
CREATE POLICY "Therapist creates plan for connected client" ON public.therapist_coping_plans FOR INSERT TO authenticated
WITH CHECK (therapist_user_id = (select auth.uid()) AND EXISTS (SELECT 1 FROM public.therapist_clients tc WHERE tc.therapist_user_id = (select auth.uid()) AND tc.client_user_id = therapist_coping_plans.client_user_id AND tc.status = 'active'));
CREATE POLICY "Therapist updates plan for connected client" ON public.therapist_coping_plans FOR UPDATE TO authenticated
USING (therapist_user_id = (select auth.uid()))
WITH CHECK (therapist_user_id = (select auth.uid()) AND EXISTS (SELECT 1 FROM public.therapist_clients tc WHERE tc.therapist_user_id = (select auth.uid()) AND tc.client_user_id = therapist_coping_plans.client_user_id AND tc.status = 'active'));
CREATE POLICY "Therapist deletes own plan" ON public.therapist_coping_plans FOR DELETE TO authenticated
USING (therapist_user_id = (select auth.uid()));

CREATE TRIGGER therapist_coping_plans_updated_at BEFORE UPDATE ON public.therapist_coping_plans
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE OR REPLACE FUNCTION public.notify_client_coping_plan() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.notifications (user_id, kind, title, body, route)
  VALUES (NEW.client_user_id, 'coping_plan_shared',
    CASE WHEN TG_OP = 'INSERT' THEN 'Your therapist made you a coping plan' ELSE 'Your coping plan was updated' END,
    'Open it any time from My therapist.', '/my-therapist#coping-plan');
  RETURN NEW;
END; $$;
REVOKE EXECUTE ON FUNCTION public.notify_client_coping_plan() FROM public, anon, authenticated;
CREATE TRIGGER therapist_coping_plans_notify AFTER INSERT ON public.therapist_coping_plans
FOR EACH ROW EXECUTE FUNCTION public.notify_client_coping_plan();