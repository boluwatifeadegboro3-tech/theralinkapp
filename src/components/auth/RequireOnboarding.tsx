import { ReactNode, useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { SplashScreen } from '@/components/SplashScreen';
import { ErrorFallback } from '@/components/ErrorFallback';
import { signInDestination } from '@/lib/authDestination';

/**
 * Keeps dashboard/settings unreachable until onboarding is actually done.
 * `/dashboard` previously had no route guard at all, and `RequireAuth` only
 * checks that a session exists (true the instant signUp() runs) — not that
 * onboarding finished — so pressing Back a few times during sign-up, or a
 * stray navigate() elsewhere, could render real app content for a
 * mid-signup user. Waits for `profile` (not just the initial auth check) so
 * it doesn't redirect away during the brief window profile is still loading.
 */
export function RequireOnboarding({ children }: { children: ReactNode }) {
  const { user, profile, loading, refreshProfile } = useAuth();
  const location = useLocation();
  const [timedOut, setTimedOut] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resets timeout-tracking state alongside (re)starting a window.setTimeout (an external timer system), not render-computable
    setTimedOut(false);
    if (loading || !user || profile) return;
    const timer = window.setTimeout(() => setTimedOut(true), 8000);
    return () => window.clearTimeout(timer);
  }, [loading, user?.id, profile, attempt]);
  if (loading) return <SplashScreen />;
  if (!user) return <Navigate to={signInDestination(location)} replace />;
  if (!profile) return timedOut ? <ErrorFallback onRetry={() => {
    setTimedOut(false);
    setAttempt((value) => value + 1);
    void refreshProfile();
  }} /> : <SplashScreen />;
  if (!profile.onboarding_completed) return <Navigate to="/onboarding" replace />;
  return <>{children}</>;
}
