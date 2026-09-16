import { isRouteErrorResponse, useRouteError } from 'react-router-dom';
import { ErrorFallback } from '@/components/ErrorFallback';

/**
 * errorElement for the router's root route. React Router's data routers
 * (createBrowserRouter) always insert their own internal error boundary
 * around each route's element; without an explicit errorElement here it
 * falls back to React Router's own generic "Unexpected Application Error!"
 * screen for anything thrown outside the per-page ErrorBoundary in
 * RouteTransition (e.g. in AppShell, providers, or other root-layout-level
 * code) — this makes that boundary show the same on-brand fallback instead.
 */
export function RouteErrorBoundary() {
  const error = useRouteError();
  console.error('RouteErrorBoundary caught an error:', error);

  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : undefined;

  return (
    <ErrorFallback
      error={message}
      homeLabel="Go to Home"
      onRefresh={() => window.location.reload()}
      onGoHome={() => { window.location.href = '/'; }}
    />
  );
}
