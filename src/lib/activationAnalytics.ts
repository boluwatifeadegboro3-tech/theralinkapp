/**
 * Activation funnel analytics. One-shot events (per user) tracked via
 * analytics_events; a lightweight localStorage guard avoids re-firing the
 * same one-shot event across sessions.
 */
import { supabase } from '@/integrations/supabase/client';
import type { Json } from '@/integrations/supabase/types';

export type ActivationEvent =
  | 'onboarding_completed'
  | 'first_check_in'
  | 'first_thera_chat'
  | 'first_reflection'
  | 'first_moment_used'
  | 'd1_return'
  | 'd7_return'
  | 'therapist_invite_sent'
  | 'therapist_invite_accepted'
  | 'therapist_d7_return';

const LS_PREFIX = 'theralink_activation_';

function keyFor(userId: string, event: ActivationEvent) {
  return `${LS_PREFIX}${userId}:${event}`;
}

/** Fire a one-shot activation event. Safe to call from anywhere. */
export async function fireActivation(
  event: ActivationEvent,
  userId: string | null | undefined,
  extra: Record<string, unknown> = {},
) {
  if (!userId) return;
  try {
    const k = keyFor(userId, event);
    if (typeof window !== 'undefined' && window.localStorage.getItem(k)) return;
    await supabase.from('analytics_events').insert([{
      user_id: userId,
      event_name: `activation:${event}`,
      event_data: { first: true, ...extra } as unknown as Json,
      page_path: typeof window !== 'undefined' ? window.location.pathname : '',
    }]);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(k, new Date().toISOString());
    }
  } catch {/* silent */}
}
