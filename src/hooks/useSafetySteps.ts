import { useAuth } from '@/lib/auth';
import { useFeatureFlag } from '@/hooks/useFeatureFlags';

/**
 * Whether the safety steps (safety conversation, safeguarding, safety plan) are
 * open to this person. They stay off until a clinician has approved them and an
 * admin turns on the `therapist_safety_steps` switch; before that only an admin
 * sees them. The database checks the same rule (`safety_steps_on`).
 */
export function useSafetySteps(): boolean {
  const { userRole } = useAuth();
  const on = useFeatureFlag('therapist_safety_steps');
  return on || userRole === 'admin';
}
