import { useEffect, useState } from 'react';
import { saveActiveActivity, resumeStepFor, clearActiveActivity } from '@/lib/activeActivity';

/** Step state that survives leaving the screen, and shows on the dashboard as "Resume". */
export function useResumableStep(id: string, title: string, route: string, total: number, done: boolean) {
  const [step, setStep] = useState(() => resumeStepFor(id));
  useEffect(() => {
    if (done) clearActiveActivity(id);
    else if (step > 0) saveActiveActivity({ id, title, route, step, total });
  }, [id, title, route, total, step, done]);
  return [step, setStep] as const;
}
