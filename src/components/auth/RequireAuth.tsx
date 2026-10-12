import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { SplashScreen } from '@/components/SplashScreen';

/** Signed-out visitors (e.g. after pressing Back during sign-up) go to sign-in, never into app screens. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <SplashScreen />;
  if (!user) return <Navigate to="/auth" replace />;
  return <>{children}</>;
}
