import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { SubscriptionStatus, SubscriptionTier } from '@/lib/subscription';

interface ExtendedSubscriptionStatus extends SubscriptionStatus {
  bonusDaysRemaining: number;
}

interface SubscriptionContextType extends ExtendedSubscriptionStatus {
  loading: boolean;
  error: string | null;
  checkSubscription: () => Promise<void>;
  createCheckout: (priceType?: 'monthly' | 'annual') => Promise<any>;
  openCustomerPortal: () => Promise<any>;
  isPremium: boolean;
  isAdmin: boolean;
  isModerator: boolean;
  isOrgMember: boolean;
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const { user, session, userRole, profile } = useAuth();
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
  const [isModerator, setIsModerator] = useState(false);
  const [isOrgMember, setIsOrgMember] = useState(false);

  // Check if user has admin or moderator role
  useEffect(() => {
    if (!user) {
      setIsAdmin(false);
      setIsModerator(false);
      return;
    }

    if (userRole === 'admin') {
      setIsAdmin(true);
      setIsModerator(false);
      return;
    }

    if (userRole === 'moderator') {
      setIsAdmin(false);
      setIsModerator(true);
      return;
    }

    if (userRole === null || userRole === undefined) {
      const checkRoles = async () => {
        const { data } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', user.id)
          .in('role', ['admin', 'moderator']);

        setIsAdmin(data?.some(r => r.role === 'admin') || false);
        setIsModerator(data?.some(r => r.role === 'moderator') || false);
      };
      checkRoles();
    } else {
      setIsAdmin(false);
      setIsModerator(false);
    }
  }, [user, userRole]);

  // Check if user is part of an organization with a valid license
  useEffect(() => {
    if (!user || !profile?.organization_id) {
      setIsOrgMember(false);
      return;
    }

    const checkOrgLicense = async () => {
      const { data: membership } = await supabase
        .from('organization_members')
        .select('id')
        .eq('user_id', user.id)
        .eq('organization_id', profile.organization_id)
        .maybeSingle();

      if (!membership) {
        setIsOrgMember(false);
        return;
      }

      const { data } = await supabase
        .from('organization_licenses')
        .select('expires_at')
        .eq('organization_id', profile.organization_id)
        .gt('expires_at', new Date().toISOString())
        .maybeSingle();

      const orgMember = !!data;
      setIsOrgMember(orgMember);

      // If org membership is confirmed, force a subscription re-check so isPremium is updated immediately
      if (orgMember) {
        checkSubscription();
      }
    };

    checkOrgLicense();
  }, [user, profile?.organization_id]);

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

      const { data: sessionData } = await supabase.auth.getSession();
      const freshToken = sessionData?.session?.access_token;
      if (!freshToken) {
        setStatus({
          subscribed: false, tier: 'free', subscriptionEnd: null, productId: null,
          bonusDaysRemaining: 0,
        });
        setLoading(false);
        return;
      }

      const { data, error: fnError } = await supabase.functions.invoke('check-subscription', {
        headers: {
          Authorization: `Bearer ${freshToken}`,
        },
      });

      if (fnError) throw fnError;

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

      const hasSubscription = data.subscribed;

      setStatus({
        subscribed: hasSubscription,
        tier: hasSubscription ? ((data.tier as SubscriptionTier) || 'free') : 'free',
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

  const isPremium = isAdmin || isModerator || isOrgMember || status.subscribed || status.tier === 'premium' || status.tier === 'premium_annual';

  // Check for admin-granted premium
  const [hasGrantedPremium, setHasGrantedPremium] = useState(false);

  useEffect(() => {
    if (!user) { setHasGrantedPremium(false); return; }
    supabase
      .from('user_feature_grants')
      .select('expires_at')
      .eq('user_id', user.id)
      .eq('grant_type', 'premium')
      .maybeSingle()
      .then(({ data }) => {
        if (!data) { setHasGrantedPremium(false); return; }
        const expired = data.expires_at && new Date(data.expires_at) < new Date();
        setHasGrantedPremium(!expired);
      });
  }, [user]);

  const isPremiumFinal = isPremium || hasGrantedPremium;

  return (
    <SubscriptionContext.Provider value={{
      ...status,
      loading,
      error,
      checkSubscription,
      createCheckout,
      openCustomerPortal,
      isPremium: isPremiumFinal,
      isAdmin,
      isModerator,
      isOrgMember,
    }}>
      {children}
    </SubscriptionContext.Provider>
  );
}

export function useSubscriptionContext() {
  const context = useContext(SubscriptionContext);
  if (context === undefined) {
    throw new Error('useSubscriptionContext must be used within a SubscriptionProvider');
  }
  return context;
}
