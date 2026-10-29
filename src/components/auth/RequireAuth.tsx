import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { signInDestination } from '@/lib/authDestination';
import { useAuth } from '@/lib/auth';
import { SplashScreen } from '@/components/SplashScreen';

/** Signed-out visitors (e.g. after pressing Back during sign-up) go to sign-in, never into app screens. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <SplashScreen />;
  if (!user) return <Navigate to={signInDestination(location)} replace />;
  return <>{children}</>;
}
