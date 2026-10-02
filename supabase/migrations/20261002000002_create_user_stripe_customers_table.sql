-- Every billing edge function resolved a user's Stripe customer by listing
-- customers filtered on their current email address. That breaks the moment
-- a user changes their account email after subscribing: the lookup silently
-- stops finding their existing Stripe customer, and some call sites
-- (customer-portal) then create a brand new, empty customer instead -
-- sending the user to a billing portal with no subscription to manage.
-- This table caches the user -> Stripe customer mapping the first time any
-- function resolves it (by email, as before), so every subsequent call
-- looks it up by the stable user id instead of a mutable email address.
-- Internal plumbing only - edge functions read/write it via the service
-- role, never the client, so RLS is enabled with no policies (deny-all).
CREATE TABLE public.user_stripe_customers (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  stripe_customer_id text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.user_stripe_customers ENABLE ROW LEVEL SECURITY;
