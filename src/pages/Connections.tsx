import { Navigate } from 'react-router-dom';

/** Requests live on My therapist; old links land there. */
export default function Connections() {
  return <Navigate to="/my-therapist#requests" replace />;
}
