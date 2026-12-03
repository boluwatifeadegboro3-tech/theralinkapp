/**
 * What's changing with each client, worked out only from what the client
 * has shared with this therapist (shared check-ins, homework, safety flags).
 * Plain rules, no AI, so every signal can be explained and checked.
 */
export interface SignalCheckIn { user_id: string; created_at: string; mood_int: number | null; stress_int: number | null }
export interface SignalAssignment { client_id: string; status: string; due_date: string | null; completed_at: string | null }
export interface SignalRiskFlag { user_id: string }

export type SignalPriority = 'high' | 'medium' | 'low';
export interface ClientSignal { key: string; priority: SignalPriority; title: string; detail: string }

const DAY = 86_400_000;
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const one = (n: number) => n.toFixed(1);

export function buildClientSignals(
  clientId: string,
  checkIns: SignalCheckIn[],
  assignments: SignalAssignment[],
  riskFlags: SignalRiskFlag[],
  now: Date = new Date(),
): ClientSignal[] {
  const out: ClientSignal[] = [];
  const t = now.getTime();
  const mine = checkIns.filter((c) => c.user_id === clientId);
  const thisWeek = mine.filter((c) => t - Date.parse(c.created_at) < 7 * DAY);
  const lastWeek = mine.filter((c) => { const age = t - Date.parse(c.created_at); return age >= 7 * DAY && age < 14 * DAY; });
  const moods = (xs: SignalCheckIn[]) => xs.map((c) => c.mood_int).filter((m): m is number => typeof m === 'number');

  const openFlags = riskFlags.filter((f) => f.user_id === clientId).length;
  if (openFlags > 0) {
    out.push({ key: 'risk', priority: 'high', title: openFlags === 1 ? 'An unresolved safety flag' : `${openFlags} unresolved safety flags`, detail: 'Review it on their page before your next contact.' });
  }

  const nowMood = avg(moods(thisWeek));
  const beforeMood = avg(moods(lastWeek));
  if (nowMood !== null && beforeMood !== null) {
    if (beforeMood - nowMood >= 1.5) out.push({ key: 'mood-down', priority: 'high', title: 'Mood lower this week', detail: `Average ${one(nowMood)} out of 10, down from ${one(beforeMood)} the week before.` });
    else if (nowMood - beforeMood >= 1.5) out.push({ key: 'mood-up', priority: 'low', title: 'Mood higher this week', detail: `Average ${one(nowMood)} out of 10, up from ${one(beforeMood)} the week before.` });
  }

  const hardDays = new Set(thisWeek.filter((c) => typeof c.mood_int === 'number' && (c.mood_int as number) <= 3).map((c) => c.created_at.slice(0, 10))).size;
  if (hardDays >= 2) out.push({ key: 'hard-days', priority: 'high', title: `${hardDays} hard days this week`, detail: 'Days with a mood of 3 or lower.' });

  const stress = avg(thisWeek.map((c) => c.stress_int).filter((s): s is number => typeof s === 'number'));
  if (stress !== null && stress >= 7) out.push({ key: 'stress', priority: 'medium', title: 'Stress has been high', detail: `Average stress ${one(stress)} out of 10 this week.` });

  if (thisWeek.length === 0 && mine.length > 0) {
    const last = Math.max(...mine.map((c) => Date.parse(c.created_at)));
    const days = Math.floor((t - last) / DAY);
    out.push({ key: 'quiet', priority: 'medium', title: `No check-ins for ${days} days`, detail: 'They checked in before this. A gentle nudge may help.' });
  }

  const theirs = assignments.filter((a) => a.client_id === clientId);
  const overdue = theirs.filter((a) => a.status !== 'completed' && a.due_date && Date.parse(a.due_date) < t).length;
  if (overdue > 0) out.push({ key: 'overdue', priority: 'medium', title: overdue === 1 ? '1 homework task overdue' : `${overdue} homework tasks overdue`, detail: 'Worth checking whether it still fits.' });
  const done = theirs.filter((a) => a.status === 'completed' && a.completed_at && t - Date.parse(a.completed_at) < 7 * DAY).length;
  if (done > 0) out.push({ key: 'done', priority: 'low', title: done === 1 ? 'Completed 1 homework task this week' : `Completed ${done} homework tasks this week`, detail: 'Something to acknowledge together.' });

  const order: Record<SignalPriority, number> = { high: 0, medium: 1, low: 2 };
  return out.sort((a, b) => order[a.priority] - order[b.priority]);
}
