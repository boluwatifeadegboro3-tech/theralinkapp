import { useState, useEffect, useCallback } from 'react';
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
}

export function useTherapistSubscription() {
  const { user } = useAuth();
  const { t } = useTranslation('therapist');
  const [status, setStatus] = useState<TherapistSubscriptionStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  const checkSubscription = useCallback(async () => {
    if (!user) {
      setStatus(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Get fresh session token (required for Lovable Cloud ES256 JWT validation)
      const { data: sessionData } = await supabase.auth.getSession();
      const freshToken = sessionData?.session?.access_token;
      if (!freshToken) {
        setStatus({ subscribed: false, tier: 'free', clientLimit: 3, effectiveClientLimit: 3, lapsed: false, stripeStatus: 'inactive', currentClientCount: 0, subscriptionEnd: null });
        setLoading(false);
        return;
      }

      const { data, error: fnError } = await supabase.functions.invoke('check-therapist-subscription', {
        headers: { Authorization: `Bearer ${freshToken}` },
      });

      if (fnError) {
        throw new Error(fnError.message);
      }

      if (data.error) {
        throw new Error(data.error);
      }

      setStatus({
        subscribed: data.subscribed,
        tier: data.tier as TherapistTier,
        clientLimit: data.clientLimit,
        effectiveClientLimit: data.effectiveClientLimit ?? data.clientLimit,
        lapsed: data.lapsed ?? false,
        stripeStatus: data.stripeStatus ?? (data.subscribed ? 'active' : 'inactive'),
        currentClientCount: data.currentClientCount,
        subscriptionEnd: data.subscriptionEnd,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to check subscription';
      setError(message);
      console.error('Therapist subscription check error:', err);
      
      // Set default free tier on error
      setStatus({
        subscribed: false,
        tier: 'free',
        clientLimit: 3,
        effectiveClientLimit: 3,
        lapsed: false,
        stripeStatus: 'inactive',
        currentClientCount: 0,
        subscriptionEnd: null,
      });

    } finally {
      setLoading(false);
    }
  }, [user]);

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

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    checkSubscription();
  }, [checkSubscription]);

  // Auto-refresh subscription status periodically
  useEffect(() => {
    if (!user) return;

    const interval = setInterval(() => {
      checkSubscription();
    }, 60000); // Every minute

    return () => clearInterval(interval);
  }, [user, checkSubscription]);

  const effectiveLimit = status ? status.effectiveClientLimit : 3;
  const canAddClient = status ? status.currentClientCount < effectiveLimit : false;
  const clientsRemaining = status ? effectiveLimit - status.currentClientCount : 0;
  const usagePercentage = status && effectiveLimit > 0
    ? Math.round((status.currentClientCount / effectiveLimit) * 100)
    : 0;
  const isNearLimit = usagePercentage >= 80;
  const isLapsed = status?.lapsed ?? false;
  const tierConfig = status ? THERAPIST_TIERS[status.tier] : THERAPIST_TIERS.free;

  return {
    status,
    loading,
    error,
    checkoutLoading,
    canAddClient,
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
