import { useState, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { type TherapistTier, THERAPIST_TIERS } from '@/lib/therapistSubscription';
import { toast } from '@/hooks/use-toast';

interface TherapistSubscriptionStatus {
  subscribed: boolean;
  tier: TherapistTier;
  clientLimit: number;
  effectiveClientLimit: number;
  lapsed: boolean;
  stripeStatus: string;
  currentClientCount: number;
  subscriptionEnd: string | null;
  /** Set while an admin-granted pilot plan is active. */
  pilotUntil?: string | null;
}

export function useTherapistSubscription() {
  const { user } = useAuth();
  const { t } = useTranslation('therapist');
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  const freeStatus: TherapistSubscriptionStatus = {
    subscribed: false,
    tier: 'free',
    clientLimit: 3,
    effectiveClientLimit: 3,
    lapsed: false,
    stripeStatus: 'inactive',
    currentClientCount: 0,
    subscriptionEnd: null,
  };

  // Every console screen reads the same query. React Query shares the cached
  // result and deduplicates simultaneous requests instead of letting each card
  // call Stripe independently and trip the function's 10-requests/minute limit.
  const subscriptionQuery = useQuery({
    queryKey: ['therapist-subscription', user?.id],
    enabled: !!user,
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: false,
    queryFn: async (): Promise<TherapistSubscriptionStatus> => {
      // Get a fresh session token (required for Lovable Cloud ES256 JWT validation).
      const { data: sessionData } = await supabase.auth.getSession();
      const freshToken = sessionData?.session?.access_token;
      if (!freshToken) return freeStatus;

      const { data, error: fnError } = await supabase.functions.invoke('check-therapist-subscription', {
        headers: { Authorization: `Bearer ${freshToken}` },
      });
      if (fnError) throw new Error(fnError.message);
      if (data?.error) throw new Error(data.error);

      return {
        subscribed: !!data.subscribed,
        tier: (data.tier in THERAPIST_TIERS ? data.tier : 'free') as TherapistTier,
        clientLimit: data.clientLimit,
        effectiveClientLimit: data.effectiveClientLimit ?? data.clientLimit,
        lapsed: data.lapsed ?? false,
        stripeStatus: data.stripeStatus ?? (data.subscribed ? 'active' : 'inactive'),
        currentClientCount: data.currentClientCount,
        subscriptionEnd: data.subscriptionEnd,
        pilotUntil: data.pilotUntil ?? null,
      };
    },
  });

  const { refetch } = subscriptionQuery;
  const checkSubscription = useCallback(async () => {
    if (!user) return;
    // refetch() also coalesces simultaneous explicit refreshes, such as a
    // checkout return and a plan-limit update happening together.
    await refetch({ cancelRefetch: false });
  }, [user, refetch]);

  const status = user ? (subscriptionQuery.data ?? (subscriptionQuery.error ? freeStatus : null)) : null;
  const loading = !!user && subscriptionQuery.isPending;
  const error = subscriptionQuery.error instanceof Error
    ? subscriptionQuery.error.message
    : subscriptionQuery.error
      ? 'Failed to check subscription'
      : null;

  const createCheckout = useCallback(async (
    tier: 'starter' | 'pro',
    interval: 'monthly' | 'annual'
  ) => {
    if (!user) {
      toast({
        title: t('subscriptionToasts.authRequiredTitle'),
        description: t('subscriptionToasts.authRequiredDescription'),
        variant: 'destructive',
      });
      return;
    }

    // Open the tab synchronously, inside the click handler's gesture window
    // — opening it after the await below is outside that window and many
    // browsers silently block it, leaving "Redirecting…" with no checkout.
    const popup = window.open('', '_blank');

    try {
      setCheckoutLoading(true);

      const { data, error: fnError } = await supabase.functions.invoke('create-therapist-checkout', {
        body: { tier, interval },
      });

      if (fnError) {
        throw new Error(fnError.message);
      }

      if (data.error) {
        throw new Error(data.error);
      }

      if (data.updated) {
        // An active subscription was updated in place rather than a new
        // Checkout Session created (avoids double-billing on an upgrade).
        popup?.close();
        toast({ title: t('subscriptionToasts.planUpdatedTitle'), description: t('subscriptionToasts.planUpdatedDescription') });
        await checkSubscription();
      } else if (data.url && popup) {
        popup.location.href = data.url;
      } else if (data.url) {
        window.open(data.url, '_blank');
      }
    } catch (err) {
      popup?.close();
      const message = err instanceof Error ? err.message : t('subscriptionToasts.checkoutFailedDefault');
      toast({
        title: t('subscriptionToasts.checkoutErrorTitle'),
        description: message,
        variant: 'destructive',
      });
      console.error('Checkout error:', err);
    } finally {
      setCheckoutLoading(false);
    }
  }, [user, checkSubscription, t]);

  const openCustomerPortal = useCallback(async () => {
    if (!user) return;

    const popup = window.open('', '_blank');

    try {
      const { data, error: fnError } = await supabase.functions.invoke('customer-portal');

      if (fnError) {
        throw new Error(fnError.message);
      }

      if (data.error) {
        throw new Error(data.error);
      }

      if (data.url && popup) {
        popup.location.href = data.url;
      } else if (data.url) {
        window.open(data.url, '_blank');
      }
    } catch (err) {
      popup?.close();
      const message = err instanceof Error ? err.message : t('subscriptionToasts.portalFailedDefault');
      toast({
        title: t('subscriptionToasts.portalErrorTitle'),
        description: message,
        variant: 'destructive',
      });
      console.error('Customer portal error:', err);
    }
  }, [user, t]);

  const effectiveLimit = status ? status.effectiveClientLimit : 3;
  /** True only once the plan is known: an unread plan is never called full. The server refuses past the limit. */
  const planFull = !!status && status.currentClientCount >= effectiveLimit;
  const clientsRemaining = status ? effectiveLimit - status.currentClientCount : 0;
  const usagePercentage = status && effectiveLimit > 0
    ? Math.round((status.currentClientCount / effectiveLimit) * 100)
    : 0;
  const isNearLimit = usagePercentage >= 80;
  const isLapsed = status?.lapsed ?? false;
  const tierConfig = (status && THERAPIST_TIERS[status.tier]) || THERAPIST_TIERS.free;

  return {
    status,
    loading,
    error,
    checkoutLoading,
    planFull,
    clientsRemaining,
    usagePercentage,
    isNearLimit,
    isLapsed,
    tierConfig,
    checkSubscription,
    createCheckout,
    openCustomerPortal,
  };
}
