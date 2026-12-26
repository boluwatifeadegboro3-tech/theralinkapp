import { supabase } from '@/integrations/supabase/client';

/**
 * The safety plan a therapist and client make together. It is the coping plan
 * (`therapist_coping_plans`) with one more part and plainer names, not a second
 * plan. Both may change it; each save sends only the parts that person changed,
 * so neither overwrites what the other just wrote.
 */
export const SAFETY_PLAN_FIELDS = [
  { key: 'warning_signs', label: 'My early signs', hint: 'Thoughts, feelings or situations that tell you things are getting harder.' },
  { key: 'coping_steps', label: 'What helps me', hint: 'Small steps to try on your own, in order.' },
  { key: 'calming_places', label: 'Places and activities that calm me', hint: 'Where you can go or what you can do to feel steadier.' },
  { key: 'people_to_contact', label: 'People I can call', hint: 'Names and how to contact them.' },
  { key: 'professional_contacts', label: 'Professional support', hint: 'Your therapist, GP or local services, and how to reach them.' },
  { key: 'safer_space', label: 'Making my home safer', hint: 'What will be put away, and who will look after it.' },
  { key: 'reasons_to_keep_going', label: 'What matters to me', hint: 'Reasons and people that keep you going.' },
] as const;
export type SafetyPlanKey = (typeof SAFETY_PLAN_FIELDS)[number]['key'];
export type SafetyPlanValues = Record<SafetyPlanKey, string>;

export const toPlanValues = (row: Record<string, unknown> | null | undefined): SafetyPlanValues =>
  Object.fromEntries(SAFETY_PLAN_FIELDS.map((f) => [f.key, typeof row?.[f.key] === 'string' ? row[f.key] : ''])) as SafetyPlanValues;
export const hasPlan = (values: SafetyPlanValues) => SAFETY_PLAN_FIELDS.some((f) => values[f.key].trim());
export const planChanges = (before: SafetyPlanValues, after: SafetyPlanValues): Partial<Record<SafetyPlanKey, string | null>> =>
  Object.fromEntries(SAFETY_PLAN_FIELDS.filter((f) => before[f.key].trim() !== after[f.key].trim()).map((f) => [f.key, after[f.key].trim() || null]));

export async function loadSafetyPlan(therapistId: string, clientId: string) {
  const { data, error } = await supabase.from('therapist_coping_plans').select('*').eq('therapist_user_id', therapistId).eq('client_user_id', clientId).maybeSingle();
  return { row: data as (Record<string, unknown> & { updated_at: string; created_at: string }) | null, error };
}

// The new column and function are newer than the generated database types.
export async function saveSafetyPlanAsTherapist(therapistId: string, clientId: string, changes: Partial<Record<SafetyPlanKey, string | null>>): Promise<boolean> {
  const { data, error } = await supabase.from('therapist_coping_plans')
    .upsert({ therapist_user_id: therapistId, client_user_id: clientId, ...changes } as never, { onConflict: 'therapist_user_id,client_user_id' }).select('id');
  return !error && !!data?.length;
}
export async function saveSafetyPlanAsClient(therapistId: string, changes: Partial<Record<SafetyPlanKey, string | null>>): Promise<boolean> {
  const { error } = await supabase.rpc('update_my_safety_plan' as never, { p_therapist_user_id: therapistId, p_changes: changes } as never);
  return !error;
}

