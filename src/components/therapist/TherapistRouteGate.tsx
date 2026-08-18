import { ReactNode, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { SplashScreen } from '@/components/SplashScreen';

/**
 * Atomic guard for every therapist-facing route.
 *
 * Blocks all rendering (branded splash only) until:
 *   1. Auth resolves
 *   2. User role is known
 *   3. therapist_applications.status has been fetched
 *
 * Then routes ONCE:
 *   - no application       → /become-therapist
 *   - status = pending     → /therapist-pending
 *   - status = rejected    → /therapist-pending (rejected panel)
 *   - status = approved &&
 *     onboarding_completed → renders {children}
 *   - status = approved &&
 *     !onboarding_completed→ /therapist/onboarding
 *
 * This is the single source of truth — child routes should NOT re-check
 * application status or navigate on mount. That eliminates the client-dashboard
 * flash during therapist onboarding.
 *
 * Resilience: opening the console straight from an email is a cold start, and if
 * auth, role or the application lookup never resolves the gate used to sit on the
 * loader forever. A watchdog retries once and then sends the user somewhere
 * useful instead of leaving them stuck.
 */
export function TherapistRouteGate({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const { user, profile, userRole, loading: authLoading } = useAuth();
  const [resolved, setResolved] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const settled = useRef(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      // Email deep-links (e.g. "Review request") land here signed out. Keep the
      // full destination so sign-in returns them to the right view.
      const dest = `${window.location.pathname}${window.location.search}`;
      navigate(`/auth?redirect=${encodeURIComponent(dest)}`, { replace: true });
      return;
    }
    if (userRole === null) return; // still loading role
    if (!profile) return;

    let cancelled = false;
    (async () => {
      if (userRole !== 'therapist' && userRole !== 'admin') {
        settled.current = true;
        navigate('/dashboard', { replace: true });
        return;
      }
      const { data, error } = await supabase
        .from('therapist_applications')
        .select('status')
        .eq('user_id', user.id)
        .order('submitted_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (cancelled) return;

      if (error) return; // watchdog below retries / redirects

      const status = data?.status;
      settled.current = true;
      if (!status) { navigate('/become-therapist', { replace: true }); return; }
      if (status === 'pending' || status === 'rejected') {
        navigate('/therapist-pending', { replace: true });
        return;
      }
      if (status === 'approved') {
        if (!profile.onboarding_completed) {
          navigate('/therapist/onboarding', { replace: true });
          return;
        }
        setResolved(true);
      }
    })();
    return () => { cancelled = true; };
  }, [user, profile, userRole, authLoading, navigate, attempt]);

  // Watchdog: never leave the console stuck on the loading screen.
  useEffect(() => {
    if (resolved) return;
    const timer = window.setTimeout(() => {
      if (settled.current || resolved) return;
      if (attempt === 0) {
        setAttempt(1); // one retry
        return;
      }
      navigate(
        user
          ? '/therapist-pending'
          : `/auth?redirect=${encodeURIComponent(`${window.location.pathname}${window.location.search}`)}`,
        { replace: true },
      );
    }, attempt === 0 ? 6000 : 6000);
    return () => window.clearTimeout(timer);
  }, [attempt, resolved, navigate, user]);

  if (!resolved) return <SplashScreen />;
  return <>{children}</>;
}
