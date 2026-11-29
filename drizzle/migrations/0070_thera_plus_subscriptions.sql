CREATE TABLE public.thera_plus_subscriptions (
  user_id uuid PRIMARY KEY,
  stripe_customer_id text,
  stripe_subscription_id text UNIQUE,
  status text NOT NULL DEFAULT 'inactive',
  current_period_end timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.thera_plus_subscriptions TO authenticated;
GRANT ALL ON public.thera_plus_subscriptions TO service_role;
ALTER TABLE public.thera_plus_subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own Thera Plus plan" ON public.thera_plus_subscriptions
  FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);