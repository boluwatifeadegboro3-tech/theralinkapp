-- Add Stripe subscription tracking columns to organization_licenses
ALTER TABLE public.organization_licenses
ADD COLUMN IF NOT EXISTS stripe_subscription_id TEXT,
ADD COLUMN IF NOT EXISTS expires_at TIMESTAMP WITH TIME ZONE;

-- Create index for faster subscription lookups
CREATE INDEX IF NOT EXISTS idx_org_licenses_stripe_sub 
ON public.organization_licenses(stripe_subscription_id)
WHERE stripe_subscription_id IS NOT NULL;