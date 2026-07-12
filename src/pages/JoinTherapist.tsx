import { Navigate, useParams } from 'react-router-dom';

/**
 * `/join/:token` is the legacy invite path. All invite flows now converge on
 * `/invite/:token`, which handles both the new `client_invitations` tokens and
 * the legacy `therapist_invite_tokens` tokens as a fallback.
 */
export default function JoinTherapist() {
  const { token } = useParams<{ token: string }>();
  if (!token) return <Navigate to="/" replace />;
  return <Navigate to={`/invite/${token}`} replace />;
}
