import { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { SubscriptionStatus, SubscriptionTier } from '@/lib/subscription';
import { goToPayment } from '@/lib/goToPayment';

interface ExtendedSubscriptionStatus extends SubscriptionStatus {
  bonusDaysRemaining: number;
}

interface SubscriptionContextType extends ExtendedSubscriptionStatus {
  loading: boolean;
  error: string | null;
  checkSubscription: () => Promise<void>;
  openCustomerPortal: () => Promise<any>;
  isPremium: boolean;
  isAdmin: boolean;
  isModerator: boolean;
  isOrgMember: boolean;
}

// The server allows only a few checks a minute per account. Screens, tabs and
// sign-in refreshes all ask, so automatic checks are spaced out, one request
// is shared by everyone asking at once, and a "too many requests" answer is
// waited out instead of being asked again.
const AUTO_CHECK_GAP_MS = 30_000;
const DEFAULT_WAIT_MS = 60_000;

/** How long the server asked us to wait, or null when the error is not a 429. */
export async function tooManyRequestsWaitMs(err: unknown): Promise<number | null> {
  const response = (err as { context?: Response } | null)?.context;
  if (!response || response.status !== 429) return null;
  const seconds = Number(response.headers?.get?.('Retry-After'));
  return Number.isFinite(seconds) && seconds > 0 ? seconds * 1000 : DEFAULT_WAIT_MS;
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

  const userId = user?.id ?? null;
  const signedIn = !!user && !!session;
  const inFlight = useRef<Promise<void> | null>(null);
  const lastChecked = useRef<{ userId: string; at: number } | null>(null);
  const waitUntil = useRef(0);

  const runCheck = useCallback(async (force: boolean) => {
    const free: ExtendedSubscriptionStatus = {
      subscribed: false, tier: 'free', subscriptionEnd: null, productId: null,
      bonusDaysRemaining: 0,
    };
    if (!userId || !signedIn) {
      lastChecked.current = null;
      setStatus(free);
      setLoading(false);
      return;
    }

    if (inFlight.current) return inFlight.current;
    const now = Date.now();
    const last = lastChecked.current;
    const sameUser = last?.userId === userId;
    // The server asked us to wait: keep what we already know.
    if (sameUser && now < waitUntil.current) return;
    if (!force && sameUser && now - last.at < AUTO_CHECK_GAP_MS) return;

    const request = (async () => {
      lastChecked.current = { userId, at: now };
      try {
        setError(null);

        const { data: sessionData } = await supabase.auth.getSession();
        const freshToken = sessionData?.session?.access_token;
        if (!freshToken) {
          setStatus(free);
          return;
        }

        const { data, error: fnError } = await supabase.functions.invoke('check-subscription', {
          headers: {
            Authorization: `Bearer ${freshToken}`,
          },
        });

        if (fnError) throw fnError;

        const checkedAt = new Date();

        const { data: rewards } = await supabase
          .from('referral_rewards')
          .select('premium_days, expires_at')
          .eq('user_id', userId)
          .gt('expires_at', checkedAt.toISOString());

        const bonusDaysRemaining = (rewards || []).reduce((sum, r) => {
          const expiresAt = new Date(r.expires_at);
          const daysLeft = Math.max(0, Math.ceil((expiresAt.getTime() - checkedAt.getTime()) / (1000 * 60 * 60 * 24)));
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
        const waitMs = await tooManyRequestsWaitMs(err);
        if (waitMs !== null) {
          // Asked too often. What we last learned is still true, so keep it
          // (never drop a subscriber to free) and ask again later.
          waitUntil.current = Date.now() + waitMs;
          setError(null);
          return;
        }
        // Edge runtime can return transient 503s (SUPABASE_EDGE_RUNTIME_SERVICE_DEGRADED).
        // Silently fall back to free tier. clients are free anyway, so this is non-blocking.
        const msg = err instanceof Error ? err.message : String(err);
        if (!/non-2xx|503|degraded/i.test(msg)) {
          console.warn('Subscription check failed, defaulting to free tier:', msg);
        }
        setError(null);
        setStatus(free);
      } finally {
        setLoading(false);
        inFlight.current = null;
      }
    })();
    inFlight.current = request;
    return request;
  }, [userId, signedIn]);

  // Screens that ask by name (after a payment, after adding a client) always
  // get a fresh answer; the automatic checks below are spaced out.
  const checkSubscription = useCallback(() => runCheck(true), [runCheck]);
  const autoCheck = useCallback(() => runCheck(false), [runCheck]);

  // Check if user has admin or moderator role
  useEffect(() => {
    if (!user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- synchronous early-return branch of an effect that also does async role-fetching below; not safe to split into pure derived render state without restructuring the whole effect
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
      // eslint-disable-next-line react-hooks/set-state-in-effect -- synchronous early-return branch of an effect that also does async license-checking below; not safe to split into pure derived render state without restructuring the whole effect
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
        .rpc('get_org_license_safe', { p_org_id: profile.organization_id })
        .maybeSingle();

      // Check if license is still valid
      const validLicense = data && data.expires_at && new Date(data.expires_at) > new Date()
        ? data
        : null;

      const orgMember = !!validLicense;
      setIsOrgMember(orgMember);

      // If org membership is confirmed, force a subscription re-check so isPremium is updated immediately
      if (orgMember) {
        void checkSubscription();
      }
    };

    checkOrgLicense();
  }, [user, profile?.organization_id]);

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
        goToPayment(data.url);
      }

      return data;
    } catch (err) {
      newWindow?.close();
      throw err;
    }
  }, [session]);

  // Check subscription on mount and when user changes
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    void autoCheck();
  }, [autoCheck]);

  // Refresh subscription status periodically (every 60 seconds)
  useEffect(() => {
    if (!user) return;

    const interval = setInterval(() => { void autoCheck(); }, 60000);
    return () => clearInterval(interval);
  }, [user, autoCheck]);

  // All client users are now free. isPremium is always true
  const isPremiumFinal = true;

  return (
    <SubscriptionContext.Provider value={{
      ...status,
      loading,
      error,
      checkSubscription,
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
