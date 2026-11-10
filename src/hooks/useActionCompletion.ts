import { useCallback } from 'react';
import { toast } from '@/hooks/use-toast';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

export type ActionSource = 'focus_recommendation' | 'moment' | 'tool' | 'track_module' | 'skill';

export interface LogCompletionInput {
  actionTitle: string;
  actionSource: ActionSource;
  sourceId?: string;
  /**
   * The check-in this action's plan actually came from, or null when the
   * action isn't tied to any specific check-in (a moment tile, a standalone
   * tool, a track module, a skill practice, Today's Focus). Required so a
   * caller can't silently fall back to "whichever check-in is most recent" —
   * that guess is what used to misattribute completions across check-ins.
   */
  checkinId: string | null;
  focusArea?: string | null;
  route?: string | null;
  responseText?: string;
}

export interface LogOutcomeInput {
  emotionalStateAfter?: string[];
  /** 1-5 */
  wellbeingAfter?: number;
  foundHelpful?: boolean | null;
  responseText?: string;
}

/**
 * A rough 1-5 "wellbeing" read from the 1-10 mood/stress a check-in already
 * captures, so a completed action's "before" state sits on the same scale as
 * any after-rating without asking the user to rate themselves twice.
 */
function wellbeingFromCheckIn(moodInt: number | null | undefined, stressInt: number | null | undefined): number | null {
  // Only compute a value when both signals are real — defaulting a missing
  // one to a neutral midpoint would fabricate a fake baseline instead of
  // correctly excluding the row.
  if (moodInt == null || stressInt == null) return null;
  return Math.max(1, Math.min(5, Math.round(((moodInt + (10 - stressInt)) / 2 / 10) * 5)));
}

/**
 * Connects a completed Focus Area action / moment / track module / tool back
 * to the user's wellbeing history: what it was, what they were feeling
 * beforehand (pulled from their latest check-in, not re-asked), and —
 * optionally — how they felt afterwards and whether it helped. This is what
 * lets the app eventually answer "what does this person tend to find
 * helpful?" instead of just logging a mood number.
 */
export function useActionCompletion() {
  const { user } = useAuth();
  const { t } = useTranslation('common');

  const logCompletion = useCallback(
    async (input: LogCompletionInput): Promise<string | null> => {
      if (!user?.id) return null;

      // Only used for "before" mood context, which legitimately wants the
      // user's latest check-in regardless of which check-in (if any) this
      // action's plan came from — checkin_id itself comes from the caller.
      const { data: lastCheckIn } = await supabase
        .from('check_ins')
        .select('mood_int, stress_int, energy_level_int, feeling_tags')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      const row = {
        user_id: user.id,
        focus_area: input.focusArea ?? null,
        action_title: input.actionTitle,
        action_source: input.actionSource,
        source_id: input.sourceId ?? null,
        route: input.route ?? null,
        checkin_id: input.checkinId,
        mood_before: lastCheckIn?.mood_int ?? null,
        stress_before: lastCheckIn?.stress_int ?? null,
        energy_before: lastCheckIn?.energy_level_int ?? null,
        wellbeing_before: wellbeingFromCheckIn(lastCheckIn?.mood_int, lastCheckIn?.stress_int),
        emotional_state_before: lastCheckIn?.feeling_tags ?? [],
        response_text: input.responseText ?? null,
      };

      const { data, error } = await supabase
        .from('action_completions' as any)
        .insert(row as any)
        .select('id')
        .single();

      if (error) {
        console.warn('[useActionCompletion] logCompletion failed', error);
        // Best-effort background write — never block the action the user
        // just completed, but a silent-forever failure is how this table
        // goes quietly empty, so surface it.
        toast({ title: t('errors.completionNotSaved'), variant: 'destructive' });
        return null;
      }
      return (data as any)?.id ?? null;
    },
    [user, t],
  );

  const logOutcome = useCallback(async (completionId: string, outcome: LogOutcomeInput) => {
    if (!completionId) return;
    const patch: Record<string, unknown> = {};
    if (outcome.emotionalStateAfter) patch.emotional_state_after = outcome.emotionalStateAfter;
    if (outcome.wellbeingAfter !== undefined) patch.wellbeing_after = outcome.wellbeingAfter;
    if (outcome.foundHelpful !== undefined) patch.found_helpful = outcome.foundHelpful;
    if (outcome.responseText !== undefined) patch.response_text = outcome.responseText;
    if (Object.keys(patch).length === 0) return;

    const { error } = await supabase
      .from('action_completions' as any)
      .update(patch as any)
      .eq('id', completionId);
    if (error) {
      console.warn('[useActionCompletion] logOutcome failed', error);
      toast({ title: t('errors.feedbackNotSaved'), variant: 'destructive' });
    }
  }, [t]);

  return { logCompletion, logOutcome };
}
