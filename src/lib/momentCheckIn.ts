import { supabase } from "@/integrations/supabase/client";
import { noticeWriting } from '@/lib/crisisWatch';

/**
 * Dual-write path for the 13 Moment flows onto check_ins
 * (THERALINK_MOMENTS_IMPLEMENTATION_PLAN.md Section 1/4). Called once, from
 * MomentReflection.tsx's reflection step -- every flow renders that
 * component, so this is the single place all 13 converge without touching
 * each flow's own screen. Each flow's existing write path (user_tool_entries,
 * captured_moments, or its own check_ins insert) is untouched and keeps
 * running alongside this for the dual-write period described in the plan.
 *
 * check_ins.is_shared_with_therapist already defaults to false and every
 * consumer (generate-session-prep, the therapist check-in RPCs,
 * progress-insights) already respects it -- unlike user_tool_entries before
 * Phase 1, nothing extra is needed here to get that right.
 */
export interface SaveMomentCheckInParams {
  userId: string;
  /** One of the 13 ids MomentsGrid.tsx and ACTION_POOLS already use
   * ('anger', 'lonely', 'overwhelmed', ...), or omitted/null for a
   * check_ins row started from a Toolkit exercise rather than a Moment
   * flow (THERALINK_MASTER_ROADMAP.md Phase 3, Priority 5 — "Toolkit
   * completion -> optional Moments reflection"). Either way entry_type
   * stays 'moment', so it reads back the same way in History. */
  momentType?: string | null;
  /** What was written on the moment's own screen, if that flow collected
   * any free text -- the same content already forwarded to "Talk to
   * Thera" via MomentReflection's theraRef prop. */
  freeText?: string;
  /** Each answer under the step that asked for it, so it can be read back as it was. */
  wrote?: { label: string; value: string }[];
  /** Optional, skippable answer to "what might have triggered this?". */
  triggerText?: string;
  /** better / same / worse from the reflection step. */
  helpedResponse?: string;
}

export async function saveMomentCheckIn({
  userId,
  momentType,
  freeText,
  wrote,
  triggerText,
  helpedResponse,
}: SaveMomentCheckInParams) {
  // Activation funnel: the first Moment someone saves (one-shot, no content).
  void import("@/lib/activationAnalytics")
    .then(({ fireActivation }) => fireActivation("first_moment_used", userId, { moment_type: momentType ?? null }))
    .catch(() => { /* non-critical */ });
  const result = await supabase.from("check_ins").insert({
    user_id: userId,
    entry_type: "moment",
    mode: "moment",
    moment_type: momentType ?? null,
    free_text: freeText?.trim() || null,
    trigger_text: triggerText?.trim() || null,
    helped_response: helpedResponse ?? null,
    ...(wrote?.length ? { additional_notes: { turns: wrote.map((w) => ({ question: w.label, answer: w.value.trim() })) } } : {}),
  });
  if (!result.error) noticeWriting([freeText, triggerText]);
  return result;
}
