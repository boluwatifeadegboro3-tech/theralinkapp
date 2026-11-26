import type { Database } from '@/integrations/supabase/types';
import type { NextStepsPlan } from './nextSteps';

type Insert = Database['public']['Tables']['focus_recommendations']['Insert'];
type Existing = { slot: string; note: string | null };

/** Append only: never replace an existing step or reset its completion. */
export function checkInFocusRows(userId: string, checkInId: string, plan: NextStepsPlan, existing: Existing[], completed: string[], language: string, date: string): Insert[] {
  const notes = new Set(existing.map((r) => r.note));
  let extra = Math.max(0, ...existing.map((r) => Number(/^extra_(\d+)$/.exec(r.slot)?.[1] ?? 0)));
  return plan.steps.filter((s) => !completed.includes(s.id) && !notes.has(`checkin:${checkInId}:${s.id}`)).map((s) => ({
    user_id: userId,
    focus_date: date,
    slot: `extra_${++extra}`,
    title: s.title,
    body: s.detail,
    concern: s.concern ?? plan.theme,
    category: s.tool,
    duration_min: s.durationMin ?? null,
    language,
    status: 'pending',
    note: `checkin:${checkInId}:${s.id}`,
    route: s.tool === 'thera'
      ? `/thera?from=focus_step&ref=${encodeURIComponent(`${s.title}. ${s.detail}`)}`
      : s.route || null,
  }));
}