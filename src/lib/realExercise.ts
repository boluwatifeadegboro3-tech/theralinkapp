import type { AskStep, RealExercise } from '@/config/realExercises';
import { LIFTED } from '@/config/realExercises/lowMood';

/** What was tapped, kept beside the words so an exercise can be picked up again. */
export interface Picks {
  picks: Record<string, number[]>;
  own: Record<string, string[]>;
  /** A local date and time, for example 2026-05-04T14:00. */
  when: Record<string, string>;
  /** Each chosen thing and its day (0 to 6 days from when it was planned). */
  days: Record<string, string>;
  each: Record<string, number>;
}
export interface RealEntry { title: string; answers: Record<string, string>; state: Picks }

export const noPicks = (): Picks => ({ picks: {}, own: {}, when: {}, days: {}, each: {} });

const pad = (n: number) => String(n).padStart(2, '0');
export const localDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const dayFrom = (now: Date, days: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + days, 12);

/** The things chosen in an earlier step, in order, as the person saw them. */
export function chosenThings(ex: RealExercise, step: AskStep, state: Picks, read: (t: string) => string): string[] {
  const all = ex.ask.flat();
  return (step.from ?? []).flatMap((id) => {
    const from = all.find((s) => s.id === id);
    return [...(state.picks[id] ?? []).map((i) => read(from?.options?.[i] ?? '')), ...(state.own[id] ?? [])];
  }).filter(Boolean);
}

export function isAnswered(ex: RealExercise, step: AskStep, answers: Record<string, string>, state: Picks): boolean {
  if (step.optional) return true;
  switch (step.kind) {
    case 'write': return !!answers[step.id]?.trim();
    case 'when': return !!state.when[step.id];
    case 'days': return true;
    case 'each': return chosenThings(ex, step, state, (t) => t).every((_, i) => state.each[String(i)] !== undefined);
    default: return !!(state.picks[step.id]?.length || state.own[step.id]?.length);
  }
}

/** A page can be left when its questions are answered, and at least one of a set of optional choices is. */
export function pageAnswered(ex: RealExercise, page: AskStep[], answers: Record<string, string>, state: Picks): boolean {
  if (!page.every((s) => isAnswered(ex, s, answers, state))) return false;
  if (page.length > 1 && page.every((s) => s.optional && s.kind === 'many')) return page.some((s) => state.picks[s.id]?.length || state.own[s.id]?.length);
  return true;
}

/** When to ask how it went; null for an exercise that ends in one sitting. */
export function followUpAt(ex: RealExercise, state: Picks, now: Date): Date | null {
  if (!ex.go) return null;
  const wait = ex.ask.flat().find((s) => s.kind === 'wait');
  const waited = wait && state.picks[wait.id]?.[0];
  if (wait && waited !== undefined) return new Date(now.getTime() + (wait.minutes?.[waited] ?? 30) * 60000);
  if (ex.go.askInDays) return new Date(now.getTime() + ex.go.askInDays * 86400000);
  const at = Object.values(state.when)[0];
  if (at) return new Date(Math.max(new Date(at).getTime() + (ex.go.askAfter ?? 0) * 60000, now.getTime() + 60000));
  return new Date(now.getTime() + 86400000);
}

export function nextText(ex: RealExercise, state: Picks): string {
  const { by, texts } = ex.found.next;
  const picked = by ? state.picks[by]?.[0] ?? 0 : 0;
  return texts[picked] ?? texts[0];
}

/** The low mood week, best first: what lifted them, helped a little, did not, or was not reached. */
export function liftedGroups(things: string[], each: Record<string, number>): string[][] {
  return LIFTED.map((_, level) => things.filter((_, i) => each[String(i)] === level));
}

export function readEntry(data: unknown): RealEntry | null {
  const d = data as Partial<RealEntry> | null;
  if (!d || typeof d !== 'object' || !d.state || typeof d.state !== 'object' || !d.answers) return null;
  return { title: String(d.title ?? ''), answers: d.answers, state: { ...noPicks(), ...d.state } };
}
