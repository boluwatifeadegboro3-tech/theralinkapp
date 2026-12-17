import { orderForNow, slotsForHour } from '@/lib/timeOfDayFit';
import type { FocusRecommendation, FocusSlot } from '@/hooks/useFocusActionPlan';

const SLOT_ORDER: FocusSlot[] = ['right_now', 'later_today', 'this_afternoon', 'tonight'];

/** Named slots first in time-of-day order, then extra_N slots numerically. */
export function slotRank(slot: FocusSlot): number {
  const base = SLOT_ORDER.indexOf(slot);
  if (base >= 0) return base;
  const m = /^extra_(\d+)$/.exec(slot);
  return m ? 100 + Number(m[1]) : 999;
}

/**
 * Today's steps in the order the day reads: what fits now first, then each
 * focus area's steps together, then later slots.
 */
export function orderFocusSteps(recs: FocusRecommendation[], hour = new Date().getHours()): FocusRecommendation[] {
  const timely = orderForNow(recs);
  const nowSlots = slotsForHour(hour);
  const nowFirst = (r: FocusRecommendation) => (nowSlots.includes(r.slot) ? 0 : 1);
  const order = new Map<string, number>();
  [...timely]
    .sort((a, b) => nowFirst(a) - nowFirst(b) || slotRank(a.slot) - slotRank(b.slot))
    .forEach((r) => {
      const key = r.concern ?? '';
      if (!order.has(key)) order.set(key, order.size);
    });
  return [...timely].sort(
    (a, b) =>
      nowFirst(a) - nowFirst(b) ||
      (order.get(a.concern ?? '') ?? 99) - (order.get(b.concern ?? '') ?? 99) ||
      slotRank(a.slot) - slotRank(b.slot),
  );
}

/** One step per focus area at a time, so every chosen area shows early. */
export function interleaveByArea(all: FocusRecommendation[]): FocusRecommendation[] {
  const groups = new Map<string, FocusRecommendation[]>();
  const groupOrder: string[] = [];
  for (const r of all) {
    const key = r.concern ?? '';
    if (!groups.has(key)) { groups.set(key, []); groupOrder.push(key); }
    groups.get(key)!.push(r);
  }
  const out: FocusRecommendation[] = [];
  for (let i = 0; out.length < all.length; i++) {
    let addedAny = false;
    for (const key of groupOrder) {
      const item = groups.get(key)![i];
      if (item) { out.push(item); addedAny = true; }
    }
    if (!addedAny) break;
  }
  return out;
}

/** How many steps home shows: two, or one per focus area if more. */
export function homePreviewCount(all: FocusRecommendation[]): number {
  return Math.max(2, new Set(all.map((r) => r.concern ?? '')).size);
}

/** The first unfinished step of the day. */
export function nextFocusStep(preview: FocusRecommendation[]): FocusRecommendation | null {
  return preview.find((r) => r.status !== 'completed') ?? null;
}

/**
 * The rows home shows, top to bottom: finished steps, the next one, then the
 * rest of the preview. Numbers on home are positions in this list.
 */
export function homeRows(preview: FocusRecommendation[], count: number, next: FocusRecommendation | null): FocusRecommendation[] {
  const actions = preview.slice(0, count);
  const rank = (r: FocusRecommendation) => (r.status === 'completed' ? 0 : r === next ? 1 : 2);
  return (next && !actions.includes(next) ? [...actions, next] : actions)
    .map((r, i) => ({ r, i }))
    .sort((x, y) => rank(x.r) - rank(y.r) || x.i - y.i)
    .map(({ r }) => r);
}

/**
 * The full list on /focus/steps: exactly home's rows first (so the numbers
 * match), then every other step in the same day order.
 */
export function fullStepList(recs: FocusRecommendation[], hour?: number): { steps: FocusRecommendation[]; next: FocusRecommendation | null } {
  const preview = interleaveByArea(orderFocusSteps(recs, hour));
  const next = nextFocusStep(preview);
  const top = homeRows(preview, homePreviewCount(preview), next);
  const rest = preview.filter((r) => !top.includes(r));
  return { steps: [...top, ...rest], next };
}
