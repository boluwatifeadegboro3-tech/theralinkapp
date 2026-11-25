import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { finishFocusStep } from '@/lib/focusActionPlan';
import { TOOL_ENTRY_SAVED } from '@/lib/toolEntry';

/**
 * Pages that already finish a Today's Focus step themselves: every Moment
 * (through its reflection), Cold reset, Name it, and the real-life step page.
 */
const SELF_FINISHING = [/^\/moments\//, /^\/tools\/cold-reset/, /^\/tools\/name-it/, /^\/focus\/action\//, /^\/dashboard/];

/**
 * No visible bar: when an exercise opened from Today's Focus
 * (from=right_now&step=id) saves, the step is marked done automatically and
 * the person moves to the next step, or home after the last one.
 */
export function FocusStepFinishBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const params = new URLSearchParams(location.search);
  const stepId = params.get('from') === 'right_now' ? params.get('step') : null;
  const active = !!stepId && !!user && !SELF_FINISHING.some((re) => re.test(location.pathname));
  const done = useRef<string | null>(null);

  useEffect(() => {
    if (!active || !stepId) return;
    const onSaved = async () => {
      if (done.current === stepId) return;
      done.current = stepId;
      const next = await finishFocusStep(stepId, user?.id);
      navigate(next ?? '/dashboard');
    };
    window.addEventListener(TOOL_ENTRY_SAVED, onSaved);
    return () => window.removeEventListener(TOOL_ENTRY_SAVED, onSaved);
  }, [active, stepId, user?.id, navigate]);

  return null;
}
