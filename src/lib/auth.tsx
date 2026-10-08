import { createContext, useContext, useEffect, useRef, useState, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import i18n, { ensureLocaleLoaded } from '@/i18n';
import { consumePendingInvite } from '@/lib/invitation';
import { toast as sonnerToast } from 'sonner';
import { MfaGate } from '@/components/auth/MfaGate';


interface Profile {
  id: string;
  email: string;
  nickname: string | null;
  eligibility_confirmed: boolean;
  onboarding_completed: boolean;
  onboarding_goals: string[] | null;
  country: string | null;
  timezone: string | null;
  strikes_count: number;
  created_at: string;
  referral_code: string | null;
  organization_id: string | null;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  userRole: string | null;
  loading: boolean;
  signUp: (email: string, password: string) => Promise<{ error: Error | null; data?: { user?: { id: string } | null } }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null; mfaRequired?: boolean; factorId?: string }>;
  verifyMfa: (factorId: string, code: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

/** Set while the sign-in screen is asking for a two-step code. */
export const MFA_PENDING_KEY = 'theralink:mfa-pending';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/** Races a promise against a timeout, resolving to `null` if the timeout
 * wins — a stalled (not just failed) network request must never hang a
 * caller that's awaiting it forever. */
const withTimeout = <T,>(p: PromiseLike<T>, ms: number) =>
  Promise.race([Promise.resolve(p), new Promise<null>((r) => setTimeout(() => r(null), ms))]);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [mfaOwedFactor, setMfaOwedFactor] = useState<string | null>(null);

  // Tracks whose profile is currently "current" so a slow fetchProfile that
  // resolves after logout (or after a different user has signed in on the
  // same tab) can't repopulate state with the wrong person's data.
  const currentUserIdRef = useRef<string | null>(null);

  const fetchProfile = async (userId: string) => {
    try {
      const profileRes = await withTimeout(
        supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
        5000,
      );
      const profileData = profileRes?.data ?? null;

      if (currentUserIdRef.current !== userId) return;
      if (profileData) setProfile(profileData as Profile);

      // Fetch every role row rather than .maybeSingle(): user_roles is only
      // unique on (user_id, role), not on user_id alone, so an account that
      // ends up with more than one row (e.g. the leftover 'user' row from
      // signup alongside a later-granted 'therapist' row) would make a
      // single-row query error and silently fall back to the 'client'
      // default. Pick by priority instead so the highest-privilege role
      // always wins regardless of how many rows exist.
      const roleRes = await withTimeout(
        supabase.from('user_roles').select('role').eq('user_id', userId),
        5000,
      );
      const roleRows = roleRes?.data ?? null;

      if (currentUserIdRef.current !== userId) return;
      const roles = (roleRows ?? []).map((r) => r.role);
      const rolePriority = ['admin', 'moderator', 'enterprise_admin', 'therapist', 'partner', 'user'] as const;
      const resolvedRole = rolePriority.find((role) => roles.includes(role));
      setUserRole(resolvedRole ?? 'client');

      // Load language preference from user_preferences. A language chosen on
      // this device before signing in (e.g. on the landing page) wins over the
      // saved account value and gets persisted back, instead of being
      // silently overwritten by a stale/default DB value — mirrors the same
      // local-wins logic in useLanguageSync.ts.
      const prefsRes = await withTimeout(
        supabase.from('user_preferences').select('language').eq('user_id', userId).maybeSingle(),
        5000,
      );
      const prefsData = prefsRes?.data ?? null;

      if (currentUserIdRef.current !== userId) return;
      const localLanguage = localStorage.getItem('theralink_language');
      if (localLanguage && localLanguage !== prefsData?.language) {
        await supabase
          .from('user_preferences')
          .upsert({ user_id: userId, language: localLanguage }, { onConflict: 'user_id' });
      } else if (prefsData?.language && prefsData.language !== i18n.language) {
        await ensureLocaleLoaded(prefsData.language);
        i18n.changeLanguage(prefsData.language);
      }
    } catch (e) {
      // Account details failing to load must never trap startup on the loader.
      console.warn('Profile load failed', e);
    }
  };


  const refreshProfile = async () => {
    if (user) {
      await fetchProfile(user.id);
    }
  };

  const inviteAttachedRef = useRef(false);

  useEffect(() => {
    let isMounted = true;

    const { data: { subscription: authSubscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!isMounted) return;
        setSession(session);
        setUser(session?.user ?? null);
        currentUserIdRef.current = session?.user?.id ?? null;

        if (session?.user) {
          // Background refresh — loading is already false at this point
          fetchProfile(session.user.id);

          // Attach any pending therapist invite exactly once per session.
          // Works for email/password, Google, Apple, magic link, and PWA cold starts.
          if (!inviteAttachedRef.current) {
            inviteAttachedRef.current = true;
            // defer so the SDK finishes storing tokens before we hit the RPC
            setTimeout(() => {
              consumePendingInvite().then((r) => {
                if (r?.status === 'accepted') {
                  sonnerToast.success('Connected with your therapist');
                }
              });
            }, 0);
          }

          // Two-step verification is enforced for the whole app, not just the
          // sign-in screen: a session that still owes a code is ended unless
          // the sign-in screen is actively asking for one.
          setTimeout(async () => {
            try {
              const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
              if (aal?.currentLevel === 'aal2') {
                sessionStorage.removeItem(MFA_PENDING_KEY);
                setMfaOwedFactor(null);
                return;
              }
              // If a verified code method exists and this session has not
              // satisfied it, lock the whole app behind the code screen —
              // for every sign-in method and on every session restore.
              const { data: factorData } = await supabase.auth.mfa.listFactors();
              const factor = (factorData?.totp ?? []).find((f) => f.status === 'verified');
              if (factor) {
                setMfaOwedFactor(factor.id);
              } else {
                sessionStorage.removeItem(MFA_PENDING_KEY);
                setMfaOwedFactor(null);
              }
            } catch { /* never block sign-in on this check */ }
          }, 0);

          // New-device sign-in email disabled per product decision.
        } else {
          inviteAttachedRef.current = false;
          setProfile(null);
          setUserRole(null);
        }
      }
    );


    // Startup must always settle: a stalled or failed session/profile request
    // can never leave the branded loader on screen indefinitely.
    const settle = () => { if (isMounted) setLoading(false); };
    const startupTimeout = setTimeout(settle, 8000);

    (async () => {
      try {
        const result = await withTimeout(supabase.auth.getSession(), 6000);
        const session = (result as any)?.data?.session ?? null;
        if (!isMounted) return;
        setSession(session);
        setUser(session?.user ?? null);
        currentUserIdRef.current = session?.user?.id ?? null;

        if (session?.user) {
          await withTimeout(fetchProfile(session.user.id), 6000);
          // Track user activity for re-engagement emails (fire and forget)
          supabase.functions.invoke('track-activity').catch(() => {});
        }
      } catch (e) {
        console.warn('Startup session check failed', e);
      } finally {
        clearTimeout(startupTimeout);
        settle();
      }
    })();

    return () => {
      isMounted = false;
      clearTimeout(startupTimeout);
      authSubscription.unsubscribe();
    };
  }, []);


  // Periodic role refresh to catch admin demotions within ~60 seconds
  useEffect(() => {
    if (!user) return;
    const interval = setInterval(() => {
      fetchProfile(user.id);
    }, 60000);
    return () => clearInterval(interval);
  }, [user]);

  // Keep profiles.last_active_at genuinely accurate: a 60-second heartbeat
  // while the tab is visible (paused when hidden so nobody looks "online"
  // after they have left), plus a ping on focus and on real interaction.
  useEffect(() => {
    if (!user) return;
    let last = 0;
    const ping = () => {
      if (document.visibilityState !== 'visible') return;
      const now = Date.now();
      if (now - last < 20_000) return; // throttle interaction-driven pings
      last = now;
      supabase.functions.invoke('track-activity').catch(() => {});
    };
    const interval = setInterval(ping, 60 * 1000);
    window.addEventListener('click', ping, { passive: true });
    window.addEventListener('keydown', ping, { passive: true });
    const onVisible = () => {
      if (document.visibilityState === 'visible') ping();
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', ping);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', ping);
      window.removeEventListener('click', ping);
      window.removeEventListener('keydown', ping);
    };
  }, [user]);

  // Activation funnel: fire d1_return / d7_return the first time the user
  // opens the app on the day after signup, and again on day 7 after signup.
  // Also fire onboarding_completed the first time the profile flag flips true.
  useEffect(() => {
    if (!user || !profile?.created_at) return;
    const created = new Date(profile.created_at);
    const now = new Date();
    const days = Math.floor((now.getTime() - created.getTime()) / 86400000);
    import('@/lib/activationAnalytics').then(({ fireActivation }) => {
      if (profile.onboarding_completed) {
        void fireActivation('onboarding_completed', user.id, {});
      }
      if (days >= 1) void fireActivation('d1_return', user.id, { days });
      if (days >= 7) void fireActivation('d7_return', user.id, { days });
      if (userRole === 'therapist' && days >= 7) {
        void fireActivation('therapist_d7_return', user.id, { days });
      }
    });
  }, [user, profile?.created_at, profile?.onboarding_completed, userRole]);

  const signUp = async (email: string, password: string) => {
    const redirectUrl = `${window.location.origin}/`;
    
    const { error, data } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl
      }
    });

    if (!error && data?.user?.id) {
      // Role hint so therapists never receive the client welcome email. The
      // function still resolves the real role server-side when it can.
      let roleHint: 'client' | 'therapist' = 'client';
      try {
        if (localStorage.getItem('theralink_role_intent') === 'therapist') roleHint = 'therapist';
      } catch { /* storage unavailable */ }
      supabase.functions.invoke('send-welcome-email', {
        body: { userId: data.user.id, role: roleHint },
      }).then(({ error: welcomeError }) => {
        if (welcomeError) console.warn('Welcome email failed:', welcomeError.message);
      }).catch((welcomeError) => {
        console.warn('Welcome email failed:', welcomeError);
      });
    }
    
    return { error, data };
  };

  const signIn = async (email: string, password: string) => {
    // Claim the code window before the session event fires, so the global
    // guard above doesn't end a session we are about to challenge.
    try { sessionStorage.setItem(MFA_PENDING_KEY, '1'); } catch { /* ignore */ }
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    const clearPending = () => { try { sessionStorage.removeItem(MFA_PENDING_KEY); } catch { /* ignore */ } };
    if (error) { clearPending(); return { error }; }

    // Ask for a code whenever a verified code method is enrolled and this
    // session has not satisfied it yet. Enrolled factors are the source of
    // truth — the assurance hint alone has proved unreliable.
    const { data: assurance } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (assurance?.currentLevel === 'aal2') { clearPending(); return { error: null }; }

    const { data: factors } = await supabase.auth.mfa.listFactors();
    const factor = (factors?.totp ?? []).find((item) => item.status === 'verified');
    if (factor) {
      return { error: null, mfaRequired: true, factorId: factor.id };
    }
    clearPending();
    return { error: null };
  };

  const verifyMfa = async (factorId: string, code: string) => {
    const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId });
    if (challengeError) return { error: challengeError };
    const { error } = await supabase.auth.mfa.verify({ factorId, challengeId: challenge.id, code });
    if (!error) { try { sessionStorage.removeItem(MFA_PENDING_KEY); } catch { /* ignore */ } }
    return { error };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    
    // Clear sensitive data from localStorage to prevent data persistence on shared devices
    // These keys may contain mental health goals, personal preferences, and tracking data
    const sensitiveKeys = [
      'theralink_presignup_responses',
      'theralink_referral_code',
      'theralink_anonymous_id',
      'theralink_language',
      'theralink_welcome_shown',
      'theralink_welcome_dismissed',
      'theralink_tour_pending',
      'theralink_tour_completed',
      'theralink_role_intent',
      'install-prompt-dismissed',
    ];

    try {
      sensitiveKeys.forEach(key => localStorage.removeItem(key));

      // Clear all daily quote-read markers (quote_read_YYYY-MM-DD)
      // Clear all autosaved journal/reflection drafts (theralink_draft_*)
      // Clear any prefilled inputs and continuity dismissals
      Object.keys(localStorage)
        .filter(key =>
          key.startsWith('quote_read_') ||
          key.startsWith('theralink_draft_') ||
          key.startsWith('theralink_prefill_') ||
          key.startsWith('continuity-dismissed-') ||
          key === 'theralink_active_activity' ||
          key.startsWith('theralink_focus_plan:') ||
          key.startsWith('theralink_focus_areas:')
        )
        .forEach(key => localStorage.removeItem(key));
    } catch (e) {
      console.warn('Failed to clear localStorage keys on signOut');
    }

    // Also clear sessionStorage sensitive data
    try {
      sessionStorage.removeItem('theralink_session_only');
      sessionStorage.removeItem(MFA_PENDING_KEY);
    } catch (e) {
      console.warn('Failed to clear sessionStorage');
    }
    
    setUser(null);
    setSession(null);
    setProfile(null);
    setUserRole(null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      session,
      profile,
      userRole,
      loading,
      signUp,
      signIn,
      verifyMfa,
      signOut,
      refreshProfile,
    }}>
      {user && mfaOwedFactor ? (
        <MfaGate
          onVerify={async (code) => {
            const res = await verifyMfa(mfaOwedFactor, code);
            if (!res.error) setMfaOwedFactor(null);
            return res;
          }}
          onSignOut={() => { setMfaOwedFactor(null); void signOut(); }}
        />
      ) : children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Safe version that doesn't throw - useful for components that may render during HMR
export function useAuthSafe() {
  return useContext(AuthContext);
}

/**
 * Centralised post-auth routing.
 *
 * Used by Auth, RoleSelect, and Dashboard to make sure a freshly-authenticated
 * user always lands on the right screen on the first paint. no bouncing
 * through `/dashboard` first.
 */
export interface PostAuthInputs {
  profile: {
    onboarding_completed?: boolean | null;
    intent_role?: string | null;
  } | null;
  userRole?: string | null;
  therapistApplicationStatus?: 'approved' | 'pending' | 'rejected' | null;
}

export function resolvePostAuthRoute({
  profile,
  userRole,
  therapistApplicationStatus,
}: PostAuthInputs): string {
  if (!profile) return '/auth';

  const role = (userRole || profile.intent_role || '').toLowerCase();
  const isTherapistIntent = role === 'therapist' || role === 'admin';

  // Strict application-status gating for therapist route.
  if (therapistApplicationStatus === 'approved') {
    if (!profile.onboarding_completed) return '/therapist/onboarding';
    return '/therapist';
  }
  if (therapistApplicationStatus === 'pending') return '/therapist-pending';
  if (therapistApplicationStatus === 'rejected') return '/become-therapist';

  // No application row: therapists route to the join page, never the console.
  if (isTherapistIntent) return '/become-therapist';

  // Default: client
  if (!profile.onboarding_completed) return '/onboarding';
  return '/dashboard';
}
