import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

export type ActionSource = 'focus_recommendation' | 'moment' | 'tool' | 'track_module' | 'skill';

export interface LogCompletionInput {
  actionTitle: string;
  actionSource: ActionSource;
  sourceId?: string;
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
  if (moodInt == null && stressInt == null) return null;
  const moodPart = moodInt ?? 5;
  const stressPart = stressInt != null ? 10 - stressInt : 5;
  return Math.max(1, Math.min(5, Math.round(((moodPart + stressPart) / 2 / 10) * 5)));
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

  const logCompletion = useCallback(
    async (input: LogCompletionInput): Promise<string | null> => {
      if (!user?.id) return null;

      const { data: lastCheckIn } = await supabase
        .from('check_ins')
        .select('id, mood_int, stress_int, energy_level_int, feeling_tags')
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
        checkin_id: lastCheckIn?.id ?? null,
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
        return null;
      }
      return (data as any)?.id ?? null;
    },
    [user?.id],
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
    if (error) console.warn('[useActionCompletion] logOutcome failed', error);
  }, []);

  /**
   * Some surfaces (Today's Focus) ask "how did that feel?" once for the
   * whole day's plan rather than per action. This applies that single answer
   * to every completion logged today for the given source.
   */
  const logOutcomeForToday = useCallback(
    async (actionSource: ActionSource, outcome: LogOutcomeInput) => {
      if (!user?.id) return;
      const patch: Record<string, unknown> = {};
      if (outcome.foundHelpful !== undefined) patch.found_helpful = outcome.foundHelpful;
      if (outcome.emotionalStateAfter) patch.emotional_state_after = outcome.emotionalStateAfter;
      if (outcome.wellbeingAfter !== undefined) patch.wellbeing_after = outcome.wellbeingAfter;
      if (Object.keys(patch).length === 0) return;

      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);

      const { error } = await supabase
        .from('action_completions' as any)
        .update(patch as any)
        .eq('user_id', user.id)
        .eq('action_source', actionSource)
        .gte('completed_at', startOfDay.toISOString());
      if (error) console.warn('[useActionCompletion] logOutcomeForToday failed', error);
    },
    [user?.id],
  );

  return { logCompletion, logOutcome, logOutcomeForToday };
}
