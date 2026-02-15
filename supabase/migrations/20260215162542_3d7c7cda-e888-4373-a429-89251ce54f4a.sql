
-- 1. Remove the free trial insert from handle_new_user function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_referral_code TEXT;
BEGIN
  -- Generate unique referral code
  new_referral_code := upper(substr(md5(random()::text), 1, 8));
  
  -- Create profile
  INSERT INTO public.profiles (id, email, referral_code)
  VALUES (NEW.id, NEW.email, new_referral_code);

  -- No longer grant free trial days for new users

  RETURN NEW;
END;
$$;

-- 2. Allow authenticated users to read invite codes (fixes "invalid" error)
CREATE POLICY "Authenticated users can read invite codes"
ON public.org_invite_codes FOR SELECT
USING (auth.uid() IS NOT NULL);
