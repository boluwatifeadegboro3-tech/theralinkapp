import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { useSay } from '@/i18n/plain';
import { finishNeedStep, needsRun, NEEDS_START, openNeedStep } from '@/lib/needsChoice';
import { currentReturnRoute } from '@/lib/returnRoute';

/**
 * Set while the open page is one of the things suggested for what someone
 * ticked ("What do you need right now?"): the button to the next one, instead
 * of asking how they feel after each. Null everywhere else.
 */
export function useNeedsRun(key?: string): { label: string; go: () => void } | null {
  const { user } = useAuth();
  const say = useSay();
  const navigate = useNavigate();
  const run = currentReturnRoute() === NEEDS_START ? needsRun(user?.id, key) : null;
  const next = run?.next;
  const go = useCallback(() => {
    finishNeedStep(user?.id);
    if (next) openNeedStep(user?.id, next.key);
    navigate(next?.to ?? NEEDS_START, { replace: true });
  }, [user?.id, next, navigate]);
  if (!run) return null;
  return { label: next ? say('Next: {{name}}', { name: next.title }) : say('Finish'), go };
}
