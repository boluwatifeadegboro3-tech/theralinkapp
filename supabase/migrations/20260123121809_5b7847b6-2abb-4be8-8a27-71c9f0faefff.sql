-- Create therapist_subscriptions table
CREATE TABLE public.therapist_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_id UUID NOT NULL UNIQUE,
  tier TEXT NOT NULL DEFAULT 'free',
  client_limit INTEGER NOT NULL DEFAULT 3,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  current_period_end TIMESTAMP WITH TIME ZONE,
  status TEXT NOT NULL DEFAULT 'inactive',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.therapist_subscriptions ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Therapists can view own subscription"
  ON public.therapist_subscriptions
  FOR SELECT
  USING (auth.uid() = therapist_id);

CREATE POLICY "Therapists can update own subscription"
  ON public.therapist_subscriptions
  FOR UPDATE
  USING (auth.uid() = therapist_id);

CREATE POLICY "Admins can manage all subscriptions"
  ON public.therapist_subscriptions
  FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Create trigger for updated_at
CREATE TRIGGER update_therapist_subscriptions_updated_at
  BEFORE UPDATE ON public.therapist_subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Function to get therapist's active client count
CREATE OR REPLACE FUNCTION public.get_therapist_client_count(p_therapist_id UUID)
RETURNS INTEGER AS $$
BEGIN
  RETURN (
    SELECT COUNT(*)::INTEGER
    FROM therapist_clients
    WHERE therapist_user_id = p_therapist_id
    AND status IN ('active', 'pending')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;