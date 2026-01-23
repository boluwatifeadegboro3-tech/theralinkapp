-- Update handle_new_user function to grant 7-day free trial to all new users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  trial_expires_at TIMESTAMPTZ;
BEGIN
  -- Create profile
  INSERT INTO public.profiles (id, email)
  VALUES (NEW.id, NEW.email);
  
  -- Assign default role
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'user');
  
  -- Grant 7-day free trial
  trial_expires_at := NOW() + INTERVAL '7 days';
  INSERT INTO public.referral_rewards (user_id, reward_type, premium_days, expires_at)
  VALUES (NEW.id, 'free_trial', 7, trial_expires_at);
  
  RETURN NEW;
END;
$$;