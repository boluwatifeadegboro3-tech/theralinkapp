import { organisationReturn } from '@/lib/organisationDraft';
import { createContext, useCallback, useContext, useEffect, useRef, useState, ReactNode, type Context } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import i18n, { ensureLocaleLoaded } from '@/i18n';
import { chosenAccountLanguage, withEmailLanguage } from '@/lib/languages';
import { consumePendingInvite } from '@/lib/invitation';
import { channelId } from '@/lib/realtime';
import { toast } from '@/hooks/use-toast';
import { MfaGate } from '@/components/auth/MfaGate';
import { SuspendedGate } from '@/components/auth/SuspendedGate';
import { isAccountLocked } from '@/lib/accountModeration';
import { useSay } from '@/i18n/plain';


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
  // Set by admin_set_user_moderation (account-level ban/suspend, distinct
  // from circle-level moderation). Already present on every row this
  // select('*') fetches -- just not previously acted on anywhere.
  is_banned: boolean;
  suspended_until: string | null;
  moderation_reason: string | null;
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

// One shared context across hot reloads: when this file is re-evaluated after
// an edit, a fresh createContext() would orphan already-mounted providers and
// every useAuth() would throw "must be used within an AuthProvider".
const AuthContext: Context<AuthContextType | undefined> =
  ((globalThis as any).__theralinkAuthContext ??= createContext<AuthContextType | undefined>(undefined));

/** Races a promise against a timeout, resolving to `null` if the timeout
 * wins — a stalled (not just failed) network request must never hang a
 * caller that's awaiting it forever. */
const withTimeout = <T,>(p: PromiseLike<T>, ms: number) =>
  Promise.race([Promise.resolve(p), new Promise<null>((r) => setTimeout(() => r(null), ms))]);

export function AuthProvider({ children }: { children: ReactNode }) {
  const say = useSay();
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

  // One account-details load at a time per person: sign-in, the session
  // restore and the auth event used to start two or three identical loads at
  // once, which all competed on a slow phone connection.
  const inFlightRef = useRef<{ userId: string; promise: Promise<void> } | null>(null);
  const profileLoadedForRef = useRef<string | null>(null);

  const fetchProfile = (userId: string): Promise<void> => {
    if (inFlightRef.current?.userId === userId) return inFlightRef.current.promise;
    const promise = loadProfile(userId).finally(() => {
      if (inFlightRef.current?.promise === promise) inFlightRef.current = null;
    });
    inFlightRef.current = { userId, promise };
    return promise;
  };

  const loadProfile = async (userId: string) => {
    try {
      // Run the three startup reads at the same time instead of one after
      // another — this was the main wait on the loading screen. A stalled
      // profile read is retried once with a longer window before giving up.
      const read = (ms: number) => Promise.all([
        withTimeout(supabase.from('profiles').select('*').eq('id', userId).maybeSingle(), ms),
        withTimeout(supabase.from('user_roles').select('role').eq('user_id', userId), ms),
        withTimeout(supabase.from('user_preferences').select('language').eq('user_id', userId).maybeSingle(), ms),
      ]);
      let [profileRes, roleRes, prefsRes] = await read(6000);
      if ((!profileRes || profileRes.error) && currentUserIdRef.current === userId) {
        [profileRes, roleRes, prefsRes] = await read(10000);
      }
      const profileData = profileRes?.data ?? null;

      if (currentUserIdRef.current !== userId) return;
      if (profileData) {
        setProfile(profileData as Profile);
        profileLoadedForRef.current = userId;
      }

      // Pick the highest-priority role across all role rows. A failed role
      // read keeps the role already known instead of downgrading it.
      if (roleRes && !roleRes.error) {
        const roles = (roleRes.data ?? []).map((r) => r.role);
        const rolePriority = ['admin', 'moderator', 'enterprise_admin', 'therapist', 'partner', 'user'] as const;
        const resolvedRole = rolePriority.find((role) => roles.includes(role));
        setUserRole(resolvedRole ?? 'client');
      } else {
        setUserRole((prev) => prev ?? 'client');
      }

      // A language chosen on this device wins over the saved account value.
      const prefsData = prefsRes?.data ?? null;

      if (currentUserIdRef.current !== userId) return;
      const localLanguage = localStorage.getItem('theralink_language');
      if (localLanguage && localLanguage !== prefsData?.language) {
        // Fire and forget: saving the language must never hold up the screen.
        void supabase
          .from('user_preferences')
          .upsert({ user_id: userId, language: localLanguage }, { onConflict: 'user_id' })
          .then(() => undefined, () => undefined);
      } else {
        const chosen = chosenAccountLanguage(prefsData?.language);
        if (chosen && chosen !== i18n.language) {
          void ensureLocaleLoaded(chosen)
            .then(() => i18n.changeLanguage(chosen))
            .catch(() => undefined);
        }
      }
    } catch (e) {
      // Account details failing to load must never trap startup on the loader.
      console.warn('Profile load failed', e);
    }
  };


  // Must keep the same identity for the life of the provider. Screens list it
  // as an effect dependency, and a new function on every render made them
  // reload the profile, which re-rendered this provider, without end.
  const refreshProfile = useCallback(async () => {
    const userId = currentUserIdRef.current;
    if (userId) await fetchProfile(userId);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fetchProfile only touches refs and state setters
  }, []);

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
          const userId = session.user.id;
          // A routine token refresh (about hourly) doesn't change who the
          // person is, so it never needs to re-run the sign-in checks.
          if (event === 'TOKEN_REFRESHED' && profileLoadedForRef.current === userId) return;

          // Deferred out of the auth callback: running database reads inside
          // it can stall behind the sign-in lock, which froze the screen
          // straight after logging in.
          setTimeout(() => { void fetchProfile(userId); }, 0);

          // Attach any pending therapist invite exactly once per session.
          // Works for email/password, Google, Apple, magic link, and PWA cold starts.
          if (!inviteAttachedRef.current) {
            inviteAttachedRef.current = true;
            // defer so the SDK finishes storing tokens before we hit the RPC
            setTimeout(() => {
              consumePendingInvite().then((r) => {
                if (r?.status === 'accepted') {
                  toast({ title: say('Connected with your therapist') });
                }
              }).catch(() => undefined);
            }, 0);
          }

          // Two-step verification is enforced for the whole app, not just the
          // sign-in screen: a session that still owes a code is ended unless
          // the sign-in screen is actively asking for one. This re-runs on
          // every auth event with a user, including right after a code is
          // verified (MFA_CHALLENGE_VERIFIED) — so, like the identical check
          // in signIn() below, both calls are time-boxed. Without this, a
          // stalled call here could hold the SDK's internal auth lock open
          // indefinitely, which then hangs any later call sharing it (e.g.
          // the Sign Out button right after verifying a code) with no
          // visible error — the symptom this is guarding against.
          setTimeout(async () => {
            try {
              const aalRes = await withTimeout(supabase.auth.mfa.getAuthenticatorAssuranceLevel(), 6000);
              const aal = aalRes?.data;
              if (aal?.currentLevel === 'aal2') {
                sessionStorage.removeItem(MFA_PENDING_KEY);
                setMfaOwedFactor(null);
                return;
              }
              // If a verified code method exists and this session has not
              // satisfied it, lock the whole app behind the code screen —
              // for every sign-in method and on every session restore.
              const factorsRes = await withTimeout(supabase.auth.mfa.listFactors(), 6000);
              const factorData = factorsRes?.data;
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
          setMfaOwedFactor(null);
          inviteAttachedRef.current = false;
          profileLoadedForRef.current = null;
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

  // Deleted account: if the account no longer exists on the server while
  // this device still holds a session, sign out locally and go straight to
  // the sign-up page instead of leaving a broken signed-in shell.
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const check = async () => {
      try {
        const { error } = await supabase.auth.getUser();
        if (cancelled || !error) return;
        const status = (error as { status?: number }).status;
        const code = (error as { code?: string }).code;
        const gone = code === 'user_not_found' || status === 404 || status === 403
          || /does not exist|user not found/i.test(error.message || '');
        if (!gone) return;
        await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
        window.location.replace('/auth?mode=signup');
      } catch { /* offline — try again later */ }
    };
    void check();
    // Checked every 15 seconds and whenever the tab comes back into view, so a
    // removed account is signed out within moments rather than minutes.
    const interval = setInterval(() => { if (document.visibilityState === 'visible') void check(); }, 15000);
    const onFocus = () => { void check(); };
    const onVisible = () => { if (document.visibilityState === 'visible') void check(); };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      clearInterval(interval);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [user?.id]);

  // Realtime role refresh: an admin approving a pending therapist application
  // writes `user_roles` via a delete+insert (see admin_set_user_role), not an
  // UPDATE — so both events are listened for. Without this, an already
  // logged-in applicant only picks up their new therapist console access via
  // the 60s interval above, and only while sitting on a page that reacts to
  // userRole changing (Dashboard's redirect effect) — everywhere else (nav,
  // sidebar) just silently stays stale until then.
  useEffect(() => {
    if (!user?.id) return;
    const channel = supabase
      .channel(`auth-role-${user.id}-${channelId()}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'user_roles', filter: `user_id=eq.${user.id}` },
        () => fetchProfile(user.id),
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'user_roles', filter: `user_id=eq.${user.id}` },
        () => fetchProfile(user.id),
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'user_roles', filter: `user_id=eq.${user.id}` },
        () => fetchProfile(user.id),
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user?.id]);

  // Keep profiles.last_active_at genuinely accurate: a 60-second heartbeat
  // while the tab is visible (paused when hidden so nobody looks "online"
  // after they have left), plus a ping on focus and on real interaction.
  useEffect(() => {
    if (!user) return;
    let last = 0;
    const ping = () => {
      if (document.visibilityState !== 'visible') return;
      const now = Date.now();
      if (now - last < 5 * 60_000) return; // at most one save per 5 minutes
      last = now;
      supabase.functions.invoke('track-activity').catch(() => {});
    };
    const interval = setInterval(ping, 5 * 60 * 1000);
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
    }).catch(() => {/* non-critical: never blocks auth */});
  }, [user, profile?.created_at, profile?.onboarding_completed, userRole]);

  const signUp = async (email: string, password: string) => {
    const redirectUrl = withEmailLanguage(`${window.location.origin}/`, i18n.language);

    const { error, data } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl
      }
    });

    // The welcome email is sent once the person picks what they're joining as
    // (see RoleSelect), so clients and therapists each get the right one.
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
    // Each check is time-boxed so a stalled request can't leave the
    // sign-in button spinning forever; the app-wide guard re-checks later.
    const assuranceRes = await withTimeout(supabase.auth.mfa.getAuthenticatorAssuranceLevel(), 6000);
    const assurance = assuranceRes?.data;
    if (assurance?.currentLevel === 'aal2') { clearPending(); return { error: null }; }

    const factorsRes = await withTimeout(supabase.auth.mfa.listFactors(), 6000);
    const factors = factorsRes?.data;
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
    // Time-boxed: a stalled network call (e.g. behind the SDK's internal
    // auth lock, if a prior call like the MFA re-check above is slow to
    // release it) must never leave the Sign Out button hanging forever
    // with no way back to a signed-out state except an awkward browser-back.
    await withTimeout(supabase.auth.signOut(), 6000);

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
      // An ID or photo picked before sign-up must not stay on a shared device.
      void import('@/lib/guestTherapistFiles').then((m) => m.clearGuestTherapistFiles()).catch(() => undefined);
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
          key.startsWith('theralink_focus_words:') ||
          key.startsWith('theralink_day_story:') ||
          key.startsWith('theralink_reminder_later:') ||
          key.startsWith('theralink_focus_areas:') ||
          key.startsWith('theralink:moment-next:') ||
          key.startsWith('theralink:thera-remembered:')
        )
        .forEach(key => localStorage.removeItem(key));
    } catch (e) {
      console.warn('Failed to clear localStorage keys on signOut');
    }

    // Also clear sessionStorage sensitive data
    try {
      localStorage.removeItem('theralink_session_only');
      sessionStorage.removeItem(MFA_PENDING_KEY);
      Object.keys(sessionStorage)
        .filter(key => key.startsWith('theralink_moment:') || key === 'theralink:moment-lonely-steps' || key === 'theralink_right_now_sequence')
        .forEach(key => sessionStorage.removeItem(key));
    } catch (e) {
      console.warn('Failed to clear sessionStorage');
    }
    
    setUser(null);
    setSession(null);
    profileLoadedForRef.current = null;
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
      {user && profile && isAccountLocked(profile) ? (
        <SuspendedGate
          isBanned={profile.is_banned}
          reason={profile.moderation_reason}
          suspendedUntil={profile.suspended_until}
          onSignOut={() => void signOut()}
          onWriteToUs={() => void signOut().then(() => window.location.assign('/contact'))}
          onGetHelp={() => void signOut().then(() => window.location.assign('/get-help'))}
        />
      ) : user && mfaOwedFactor ? (
        <MfaGate
          onVerify={async (code) => {
            const res = await verifyMfa(mfaOwedFactor, code);
            if (!res.error) setMfaOwedFactor(null);
            return res;
          }}
          // The lock stays up until the session has really ended.
          onSignOut={() => void signOut()}
          onWriteToUs={() => void signOut().then(() => window.location.assign('/contact'))}
        />
      ) : children}
    </AuthContext.Provider>
  );
}

// Used if a component renders a beat before the provider (page switch, reload):
// show a "still loading" state instead of crashing the whole screen.
const noop = async () => {};
const FALLBACK_AUTH: AuthContextType = {
  user: null,
  session: null,
  profile: null,
  userRole: null,
  loading: true,
  signUp: async () => ({ error: new Error('Still loading, please try again') }),
  signIn: async () => ({ error: new Error('Still loading, please try again') }),
  verifyMfa: async () => ({ error: new Error('Still loading, please try again') }),
  signOut: noop,
  refreshProfile: noop,
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    if (import.meta.env.DEV) console.warn('useAuth rendered outside AuthProvider; using loading fallback');
    return FALLBACK_AUTH;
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
  therapistApplicationStatus?: 'approved' | 'pending' | 'rejected' | 'revoked' | null;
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
  // Revoked (demoted) therapists land on the same page as pending/rejected —
  // it's the one screen that already knows how to disambiguate by status.
  if (therapistApplicationStatus === 'revoked') return '/therapist-pending';

  // No application row: therapists route to the join page, never the console.
  if (isTherapistIntent) return '/become-therapist';

  // Default: client. Someone who came to join or set up an organisation goes back to that first.
  if (!profile.onboarding_completed) return organisationReturn() ?? '/onboarding';
  return '/dashboard';
}
