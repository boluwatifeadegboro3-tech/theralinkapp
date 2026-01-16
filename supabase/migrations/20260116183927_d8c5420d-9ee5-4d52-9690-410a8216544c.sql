-- Create subscription_status table to track user subscriptions
CREATE TABLE public.subscription_status (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE,
  is_subscribed BOOLEAN DEFAULT FALSE,
  stripe_customer_id TEXT,
  subscription_end TIMESTAMPTZ,
  product_id TEXT,
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.subscription_status ENABLE ROW LEVEL SECURITY;

-- Admins can view all subscription statuses
CREATE POLICY "Admins can view all subscription statuses"
ON public.subscription_status
FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

-- Users can view their own subscription status
CREATE POLICY "Users can view own subscription status"
ON public.subscription_status
FOR SELECT
USING (auth.uid() = user_id);

-- Create index for faster lookups
CREATE INDEX idx_subscription_status_user_id ON public.subscription_status(user_id);

-- Create function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_subscription_status_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_subscription_status_updated_at
BEFORE UPDATE ON public.subscription_status
FOR EACH ROW
EXECUTE FUNCTION public.update_subscription_status_updated_at();