import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { SubscriptionStatus, SubscriptionTier } from '@/lib/subscription';

interface ExtendedSubscriptionStatus extends SubscriptionStatus {
  bonusDaysRemaining: number;
}

export function useSubscription() {
  const { user, session, userRole } = useAuth();
  const [status, setStatus] = useState<ExtendedSubscriptionStatus>({
    subscribed: false,
    tier: 'free',
    subscriptionEnd: null,
    productId: null,
    bonusDaysRemaining: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  // Check if user has admin role
  useEffect(() => {
    const checkAdminRole = async () => {
      if (!user) {
        setIsAdmin(false);
        return;
      }

      // First check userRole from auth context
      if (userRole === 'admin') {
        setIsAdmin(true);
        return;
      }

      // Also check user_roles table directly for admin role
      const { data } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .eq('role', 'admin')
        .maybeSingle();

      setIsAdmin(!!data);
    };

    checkAdminRole();
  }, [user, userRole]);

  const checkSubscription = useCallback(async () => {
    if (!user || !session) {
      setStatus({
        subscribed: false,
        tier: 'free',
        subscriptionEnd: null,
        productId: null,
        bonusDaysRemaining: 0,
      });
      setLoading(false);
      return;
    }

    try {
      setError(null);
      
      // Check Stripe subscription
      const { data, error: fnError } = await supabase.functions.invoke('check-subscription', {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (fnError) throw fnError;

      // Check for active referral bonus days
      const now = new Date();
      const { data: rewards } = await supabase
        .from('referral_rewards')
        .select('premium_days, expires_at')
        .eq('user_id', user.id)
        .gt('expires_at', now.toISOString());

      const bonusDaysRemaining = (rewards || []).reduce((sum, r) => {
        const expiresAt = new Date(r.expires_at);
        const daysLeft = Math.max(0, Math.ceil((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
        return sum + Math.min(daysLeft, r.premium_days);
      }, 0);

      // User has premium if they have active subscription OR active bonus days
      const hasActiveBonus = bonusDaysRemaining > 0;
      const hasSubscription = data.subscribed;

      setStatus({
        subscribed: hasSubscription || hasActiveBonus,
        tier: hasSubscription ? ((data.tier as SubscriptionTier) || 'free') : (hasActiveBonus ? 'premium' : 'free'),
        subscriptionEnd: data.subscription_end,
        productId: data.product_id,
        bonusDaysRemaining,
      });
    } catch (err) {
      console.error('Error checking subscription:', err);
      setError(err instanceof Error ? err.message : 'Failed to check subscription');
      setStatus({
        subscribed: false,
        tier: 'free',
        subscriptionEnd: null,
        productId: null,
        bonusDaysRemaining: 0,
      });
    } finally {
      setLoading(false);
    }
  }, [user, session]);

  const createCheckout = useCallback(async (priceType: 'monthly' | 'annual' = 'monthly') => {
    if (!session) throw new Error('Not authenticated');

    // Pre-open window synchronously to avoid popup blocker
    const newWindow = window.open('about:blank', '_blank');
    
    try {
      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: { priceType },
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (error) {
        newWindow?.close();
        throw error;
      }
      
      if (data?.url && newWindow) {
        newWindow.location.href = data.url;
      } else if (data?.url) {
        // Fallback to same-tab redirect if popup was blocked
        window.location.href = data.url;
      }
      
      return data;
    } catch (err) {
      newWindow?.close();
      throw err;
    }
  }, [session]);

  const openCustomerPortal = useCallback(async () => {
    if (!session) throw new Error('Not authenticated');

    // Pre-open window synchronously to avoid popup blocker
    const newWindow = window.open('about:blank', '_blank');
    
    try {
      const { data, error } = await supabase.functions.invoke('customer-portal', {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (error) {
        newWindow?.close();
        throw error;
      }
      
      if (data?.url && newWindow) {
        newWindow.location.href = data.url;
      } else if (data?.url) {
        // Fallback to same-tab redirect if popup was blocked
        window.location.href = data.url;
      }
      
      return data;
    } catch (err) {
      newWindow?.close();
      throw err;
    }
  }, [session]);

  // Check subscription on mount and when user changes
  useEffect(() => {
    checkSubscription();
  }, [checkSubscription]);

  // Refresh subscription status periodically (every 60 seconds)
  useEffect(() => {
    if (!user) return;
    
    const interval = setInterval(checkSubscription, 60000);
    return () => clearInterval(interval);
  }, [user, checkSubscription]);

  return {
    ...status,
    loading,
    error,
    checkSubscription,
    createCheckout,
    openCustomerPortal,
    // Admins get premium features for free
    isPremium: isAdmin || status.tier === 'premium' || status.tier === 'premium_annual' || status.bonusDaysRemaining > 0,
    isAdmin,
  };
}
