import { ReactNode, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth, resolvePostAuthRoute } from '@/lib/auth';
import { useTherapistApplicationStatus } from '@/hooks/useTherapistApplicationStatus';
import { RouteTransitionFallback } from '@/components/RouteTransitionFallback';

/**
 * Wraps public/marketing routes (Landing, Auth, questionnaire, etc.).
 *
 * - Unauthenticated visitors see `children` (the marketing / login UI).
 * - Authenticated visitors are silently sent to the workspace matching
 *   their role (client dashboard / therapist console / admin / pending /
 *   onboarding), so returning users never see the landing or login screen.
 *
 * Session persistence itself is handled by the Supabase client
 * (persistSession + autoRefreshToken). This component only prevents the UI
 * from asking a user to re-authenticate that already is.
 */
export function AuthenticatedRedirect({ children }: { children: ReactNode }) {
  const { user, profile, userRole, loading } = useAuth();

  // Only look up the therapist application when the user is a therapist/admin
  // intent; otherwise skip the query entirely (returns { status: 'none' }).
  const isTherapistIntent =
    !!user &&
    (userRole === 'therapist' ||
      userRole === 'admin' ||
      ((profile as any)?.intent_role === 'therapist'));
  const { status: appStatus, loading: appLoading } =
    useTherapistApplicationStatus(isTherapistIntent ? user?.id : null);

  // Hard stop on waiting: if account details cannot load, show the public page
  // rather than holding the wordmark on screen forever.
  const [waitedTooLong, setWaitedTooLong] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setWaitedTooLong(true), 8000);
    return () => clearTimeout(t);
  }, []);

  // Never intercept when the URL carries a Supabase password-recovery signal.
  // Recovery links auto-sign the user in; without this bypass, the guard would
  // send them into the dashboard before they can set a new password.
  if (typeof window !== 'undefined') {
    const search = window.location.search;
    const hash = window.location.hash;
    const hasRecovery =
      /(^|[?&])code=/.test(search) ||
      /(^|#|&)type=recovery(&|$)/.test(hash);
    if (hasRecovery) return <Navigate to={`/reset-password${search}${hash}`} replace />;
  }

  // Wait for auth + (if applicable) profile + therapist app status before
  // deciding anything, so we never flash Landing under a signed-in user.
  if (loading && !waitedTooLong) return <RouteTransitionFallback />;

  if (!user) return <>{children}</>;

  // Session exists but profile still hydrating.
  if (!profile) return waitedTooLong ? <>{children}</> : <RouteTransitionFallback />;

  if (isTherapistIntent && appLoading && !waitedTooLong) return <RouteTransitionFallback />;


  // A transient status-fetch failure ('error') is treated the same as
  // "status unknown yet" here, never as a reason to hold this app-wide
  // splash indefinitely — matching the hook's own "never strand the splash"
  // guarantee. The default routing this falls back to is the same
  // graceful degradation this already did for 'none'.
  const destination = resolvePostAuthRoute({
    profile,
    userRole,
    therapistApplicationStatus:
      isTherapistIntent && appStatus !== 'none' && appStatus !== 'error' ? appStatus : null,
  });

  return <Navigate to={destination} replace />;
}
