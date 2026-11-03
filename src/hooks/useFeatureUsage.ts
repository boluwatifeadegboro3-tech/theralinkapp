import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useSubscription } from './useSubscription';
import { FeatureType, getFeatureLimit, canUseFeature, getRemainingUses } from '@/lib/subscription';

interface FeatureUsageState {
  spiral: number;
  calm_now: number;
  ai_chat: number;
}

export function useFeatureUsage() {
  const { user } = useAuth();
  const { tier, isPremium } = useSubscription();
  const [usage, setUsage] = useState<FeatureUsageState>({
    spiral: 0,
    calm_now: 0,
    ai_chat: 0,
  });
  const [loading, setLoading] = useState(true);

  // Fetch current usage for today
  const fetchUsage = useCallback(async () => {
    if (!user) {
      setUsage({ spiral: 0, calm_now: 0, ai_chat: 0 });
      setLoading(false);
      return;
    }

    try {
      const today = new Date().toISOString().split('T')[0];
      
      const { data, error } = await supabase
        .from('daily_feature_usage')
        .select('feature, usage_count')
        .eq('user_id', user.id)
        .eq('date', today);

      if (error) throw error;

      const newUsage: FeatureUsageState = {
        spiral: 0,
        calm_now: 0,
        ai_chat: 0,
      };

      data?.forEach((row) => {
        if (row.feature === 'spiral') newUsage.spiral = row.usage_count || 0;
        if (row.feature === 'calm_now') newUsage.calm_now = row.usage_count || 0;
        if (row.feature === 'ai_chat') newUsage.ai_chat = row.usage_count || 0;
      });

      setUsage(newUsage);
    } catch (err) {
      console.error('Error fetching feature usage:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    fetchUsage();
  }, [fetchUsage]);

  // Check if user can use a feature
  const checkCanUse = useCallback((feature: FeatureType): boolean => {
    // Premium users have unlimited access
    if (isPremium) return true;
    
    const currentUsage = usage[feature];
    return canUseFeature(tier, feature, currentUsage);
  }, [tier, isPremium, usage]);

  // Increment usage for a feature
  const incrementUsage = useCallback(async (feature: FeatureType): Promise<boolean> => {
    if (!user) return false;

    // Premium users don't need to track (but we still do for analytics)
    const canProceed = checkCanUse(feature);
    
    if (!canProceed && !isPremium) {
      return false;
    }

    try {
      const today = new Date().toISOString().split('T')[0];
      
      // Upsert usage record
      const { error } = await supabase
        .from('daily_feature_usage')
        .upsert(
          {
            user_id: user.id,
            feature,
            date: today,
            usage_count: usage[feature] + 1,
            updated_at: new Date().toISOString(),
          },
          {
            onConflict: 'user_id,feature,date',
          }
        );

      if (error) throw error;

      // Update local state
      setUsage((prev) => ({
        ...prev,
        [feature]: prev[feature] + 1,
      }));

      return true;
    } catch (err) {
      console.error('Error incrementing feature usage:', err);
      return false;
    }
  }, [user, usage, checkCanUse, isPremium]);

  // Get remaining uses for a feature
  const getRemaining = useCallback((feature: FeatureType): number | 'unlimited' => {
    if (isPremium) return 'unlimited';
    return getRemainingUses(tier, feature, usage[feature]);
  }, [tier, isPremium, usage]);

  // Get limit for a feature
  const getLimit = useCallback((feature: FeatureType): number => {
    return getFeatureLimit(tier, feature);
  }, [tier]);

  return {
    usage,
    loading,
    checkCanUse,
    incrementUsage,
    getRemaining,
    getLimit,
    refetch: fetchUsage,
  };
}
