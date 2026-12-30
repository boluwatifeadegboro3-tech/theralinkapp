import { Navigate, useParams, useSearchParams } from 'react-router-dom';
import { clientPagePath } from '@/lib/clientPagePath';

/** The older address of a client's page, still in notifications and emails already sent. */
export function ClientPageRedirect() {
  const { clientId } = useParams();
  const [params] = useSearchParams();
  if (!clientId || clientId === 'undefined' || clientId === 'null') return <Navigate to="/therapist" replace />;
  return <Navigate to={clientPagePath(clientId, params.get('tab') === 'before-session' ? 'brief' : undefined)} replace />;
}
