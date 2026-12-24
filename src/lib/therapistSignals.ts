import { inEnglish, type Say } from '@/i18n/plain';
/**
 * What's changing with each client, worked out only from what the client
 * has shared with this therapist (shared check-ins, homework, safety flags).
 * Plain rules, no AI, so every signal can be explained and checked.
 */
export interface SignalCheckIn { user_id: string; created_at: string }
export interface SignalAssignment { client_id: string; status: string; due_date: string | null; completed_at: string | null }
export interface SignalRiskFlag { user_id: string }

export type SignalPriority = 'high' | 'medium' | 'low';
export interface ClientSignal { key: string; priority: SignalPriority; title: string; detail: string }

const DAY = 86_400_000;

export function buildClientSignals(
  clientId: string,
  checkIns: SignalCheckIn[],
  assignments: SignalAssignment[],
  riskFlags: SignalRiskFlag[],
  now: Date = new Date(),
  say: Say = inEnglish,
): ClientSignal[] {
  const out: ClientSignal[] = [];
  const t = now.getTime();
  const mine = checkIns.filter((c) => c.user_id === clientId);
  const thisWeek = mine.filter((c) => t - Date.parse(c.created_at) < 7 * DAY);

  const openFlags = riskFlags.filter((f) => f.user_id === clientId).length;
  if (openFlags > 0) {
    out.push({ key: 'risk', priority: 'high', title: say('Unresolved safety flags: {{number}}', { number: openFlags }), detail: say('Review it on their page before your next contact.') });
  }

  // Therapists work from safety, engagement and practice, not mood or stress
  // numbers, so no signal is built from those ratings.

  if (thisWeek.length === 0 && mine.length > 0) {
    const last = Math.max(...mine.map((c) => Date.parse(c.created_at)));
    const days = Math.floor((t - last) / DAY);
    out.push({ key: 'quiet', priority: 'medium', title: say('Days without a check-in: {{number}}', { number: days }), detail: say('They checked in before this. A gentle nudge may help.') });
  }

  const theirs = assignments.filter((a) => a.client_id === clientId);
  const overdue = theirs.filter((a) => a.status !== 'completed' && a.due_date && Date.parse(a.due_date) < t).length;
  if (overdue > 0) out.push({ key: 'overdue', priority: 'medium', title: say('Overdue practices: {{number}}', { number: overdue }), detail: say('Worth checking whether it still fits.') });
  const done = theirs.filter((a) => a.status === 'completed' && a.completed_at && t - Date.parse(a.completed_at) < 7 * DAY).length;
  if (done > 0) out.push({ key: 'done', priority: 'low', title: say('Practices finished this week: {{number}}', { number: done }), detail: say('Something to acknowledge together.') });

  const order: Record<SignalPriority, number> = { high: 0, medium: 1, low: 2 };
  return out.sort((a, b) => order[a.priority] - order[b.priority]);
}
