import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// The sample-client demo has been removed. Redirect any lingering links
// back to the therapist console.
export default function TherapistDemoClient() {
  const navigate = useNavigate();
  useEffect(() => { navigate('/therapist', { replace: true }); }, [navigate]);
  return null;
}
