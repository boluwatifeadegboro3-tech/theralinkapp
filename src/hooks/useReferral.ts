import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

interface ReferralStats {
  totalInvites: number;
  convertedInvites: number;
  bonusDaysEarned: number;
  bonusDaysRemaining: number;
}

interface ReferralReward {
  id: string;
  reward_type: string;
  premium_days: number;
  expires_at: string;
  created_at: string;
}

export function useReferral() {
  const { user, profile } = useAuth();
  const [referralCode, setReferralCode] = useState<string | null>(null);
  const [stats, setStats] = useState<ReferralStats>({
    totalInvites: 0,
    convertedInvites: 0,
    bonusDaysEarned: 0,
    bonusDaysRemaining: 0
  });
  const [rewards, setRewards] = useState<ReferralReward[]>([]);
  const [loading, setLoading] = useState(true);

  const generateReferralCode = useCallback(async () => {
    if (!user) return null;

    // Check if user already has a code
    if (profile?.referral_code) {
      setReferralCode(profile.referral_code);
      return profile.referral_code;
    }

    // Generate new unique code
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    const { error } = await supabase
      .from('profiles')
      .update({ referral_code: code })
      .eq('id', user.id);

    if (error) {
      console.error('Failed to save referral code:', error);
      return null;
    }

    setReferralCode(code);
    return code;
  }, [user, profile]);

  const fetchReferralData = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      // Fetch user's referral code from profile
      if (profile?.referral_code) {
        setReferralCode(profile.referral_code);
      }

      // Fetch referral stats
      const { data: referrals } = await supabase
        .from('referrals')
        .select('*')
        .eq('referrer_id', user.id);

      const totalInvites = referrals?.length || 0;
      const convertedInvites = referrals?.filter(r => r.status === 'converted').length || 0;

      // Fetch rewards
      const { data: rewardsData } = await supabase
        .from('referral_rewards')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      const now = new Date();
      const activeRewards = (rewardsData || []).filter(
        r => new Date(r.expires_at) > now
      );

      const bonusDaysEarned = (rewardsData || [])
        .filter(r => r.reward_type === 'referral_bonus')
        .reduce((sum, r) => sum + r.premium_days, 0);

      const bonusDaysRemaining = activeRewards.reduce((sum, r) => {
        const expiresAt = new Date(r.expires_at);
        const daysLeft = Math.max(0, Math.ceil((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
        return sum + Math.min(daysLeft, r.premium_days);
      }, 0);

      setStats({
        totalInvites,
        convertedInvites,
        bonusDaysEarned,
        bonusDaysRemaining
      });

      setRewards(activeRewards as ReferralReward[]);
    } catch (error) {
      console.error('Error fetching referral data:', error);
    } finally {
      setLoading(false);
    }
  }, [user, profile]);

  const processReferral = useCallback(async (code: string) => {
    if (!user) return { success: false, error: 'Not authenticated' };

    try {
      const { data, error } = await supabase.functions.invoke('track-referral', {
        body: { referralCode: code, referredUserId: user.id }
      });

      if (error) throw error;
      
      // Refresh data after processing
      await fetchReferralData();
      
      return { success: true, bonusDays: data.bonusDays };
    } catch (error: any) {
      console.error('Error processing referral:', error);
      return { success: false, error: error.message };
    }
  }, [user, fetchReferralData]);

  const getShareUrl = useCallback(() => {
    const code = referralCode || profile?.referral_code;
    if (!code) return null;
    const baseUrl = 'https://theralinkapp.lovable.app';
    return `${baseUrl}/?ref=${code}`;
  }, [referralCode, profile]);

  useEffect(() => {
    fetchReferralData();
  }, [fetchReferralData]);

  return {
    referralCode,
    stats,
    rewards,
    loading,
    generateReferralCode,
    processReferral,
    getShareUrl,
    refreshData: fetchReferralData
  };
}
