import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// The sample-client experience has been removed. Redirect back to console.
export default function TherapistDemoClientExperience() {
  const navigate = useNavigate();
  useEffect(() => { navigate('/therapist', { replace: true }); }, [navigate]);
  return null;
}
