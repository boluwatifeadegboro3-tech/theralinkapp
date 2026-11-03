import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useSubscription } from './useSubscription';
import { SUBSCRIPTION_TIERS, canUseAIChat, getRemainingAIChatMessages } from '@/lib/subscription';

export function useAIChatUsage() {
  const { user } = useAuth();
  const { tier, isPremium } = useSubscription();
  const [usage, setUsage] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchUsage = useCallback(async () => {
    if (!user) {
      setUsage(0);
      setLoading(false);
      return;
    }

    try {
      const today = new Date().toISOString().split('T')[0];
      
      const { data, error } = await supabase
        .from('ai_chat_usage')
        .select('message_count')
        .eq('user_id', user.id)
        .eq('date', today)
        .maybeSingle();

      if (error) throw error;
      setUsage(data?.message_count ?? 0);
    } catch (err) {
      console.error('Error fetching AI chat usage:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const incrementUsage = useCallback(async (): Promise<boolean> => {
    if (!user) return false;

    // Premium users have unlimited messages
    if (isPremium) {
      await recordUsage();
      return true;
    }

    // Check if user can still send messages
    if (!canUseAIChat(tier, usage)) {
      return false;
    }

    await recordUsage();
    return true;

    async function recordUsage() {
      // The count is increased server-side; it can't be edited from the app.
      const { data, error } = await supabase.rpc('increment_ai_chat_usage');
      if (!error && typeof data === 'number') setUsage(data);
    }
  }, [user, tier, usage, isPremium]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState calls inside fetchUsage run after its awaited call resolves, not synchronously in this effect
    fetchUsage();
  }, [fetchUsage]);

  const limit = SUBSCRIPTION_TIERS[tier].dailyAIChatLimit;
  const remaining = getRemainingAIChatMessages(tier, usage);
  const canSend = isPremium || canUseAIChat(tier, usage);

  return {
    usage,
    limit,
    remaining,
    canSend,
    loading,
    incrementUsage,
    refreshUsage: fetchUsage,
  };
}
