import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { SplashScreen } from '@/components/SplashScreen';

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
  const { user, profile, loading } = useAuth();
  if (loading) return <SplashScreen />;
  if (!user) return <Navigate to="/auth" replace />;
  if (!profile) return <SplashScreen />;
  if (!profile.onboarding_completed) return <Navigate to="/onboarding" replace />;
  return <>{children}</>;
}
