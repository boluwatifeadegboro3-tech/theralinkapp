-- Referrals table to track invite codes and conversions
CREATE TABLE public.referrals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_id UUID NOT NULL,
  referred_id UUID,
  referral_code TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  reward_days_granted INTEGER DEFAULT 7,
  created_at TIMESTAMPTZ DEFAULT now(),
  converted_at TIMESTAMPTZ,
  UNIQUE(referral_code)
);

-- Referral rewards table to track bonus premium days
CREATE TABLE public.referral_rewards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  reward_type TEXT NOT NULL,
  premium_days INTEGER NOT NULL DEFAULT 7,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Add referral_code column to profiles for each user's unique code
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS referral_code TEXT UNIQUE;

-- Create index for faster referral code lookups
CREATE INDEX idx_referrals_code ON public.referrals(referral_code);
CREATE INDEX idx_referrals_referrer ON public.referrals(referrer_id);
CREATE INDEX idx_referral_rewards_user ON public.referral_rewards(user_id);
CREATE INDEX idx_referral_rewards_expires ON public.referral_rewards(expires_at);

-- Enable RLS
ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referral_rewards ENABLE ROW LEVEL SECURITY;

-- RLS Policies for referrals
CREATE POLICY "Users can view own referrals as referrer" 
ON public.referrals FOR SELECT 
USING (referrer_id = auth.uid());

CREATE POLICY "Users can view referrals where they are referred" 
ON public.referrals FOR SELECT 
USING (referred_id = auth.uid());

CREATE POLICY "Users can insert own referrals" 
ON public.referrals FOR INSERT 
WITH CHECK (referrer_id = auth.uid());

-- RLS Policies for referral_rewards
CREATE POLICY "Users can view own rewards" 
ON public.referral_rewards FOR SELECT 
USING (user_id = auth.uid());