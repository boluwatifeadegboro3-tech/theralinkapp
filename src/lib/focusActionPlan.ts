import { supabase } from '@/integrations/supabase/client';

/**
 * Marks a focus_recommendations row completed from outside the
 * useFocusActionPlan hook's own component tree — e.g. from a Moments
 * page reached via the Right Now sequence (see rightNowSequence.ts),
 * where finishing the exercise there should count the same as tapping
 * "Done" on the dashboard card. Mirrors useFocusActionPlan's own
 * updateStatus write + side effects so completing a step either way
 * looks identical.
 */
export async function completeFocusRecommendation(id: string, userId?: string | null): Promise<void> {
  try {
    const { error } = await supabase
      .from('focus_recommendations' as any)
      .update({ status: 'completed', completed_at: new Date().toISOString() })
      .eq('id', id);
    if (error) { console.warn('completeFocusRecommendation failed', error); return; }
    supabase.functions.invoke('update-intelligence-profile', { body: {} }).catch(() => {});
    if (userId) {
      void import('@/lib/interventionOutcomes')
        .then(({ logInterventionOutcome }) => logInterventionOutcome('focus_slot', userId))
        .catch(() => {});
    }
    // Lets a still-mounted dashboard (e.g. open in another tab) pick up
    // the change — useFocusActionPlan listens for this same event after
    // a plan regeneration.
    window.dispatchEvent(new CustomEvent('theralink:focus-plan-ready'));
  } catch (e) {
    console.warn('completeFocusRecommendation failed', e);
  }
}

/**
 * A Today's Focus step opened as an in-app tool (from=right_now&step=id):
 * finishing the tool marks that step done and returns where to go next in
 * the Start sequence (the dashboard after the last one). Null when the tool
 * wasn't opened from Today's Focus.
 */
export async function finishFocusStep(stepId: string | null, userId?: string | null): Promise<string | null> {
  if (!stepId) return null;
  await completeFocusRecommendation(stepId, userId);
  const { advanceRightNowSequence } = await import('@/lib/rightNowSequence');
  return advanceRightNowSequence(stepId) ?? '/dashboard';
}
