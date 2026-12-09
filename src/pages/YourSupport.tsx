import { Navigate } from 'react-router-dom';

/** Your support now lives inside My therapist; old links land there. */
export default function YourSupport() {
  return <Navigate to="/my-therapist" replace />;
}
