import { describe, expect, it } from 'vitest';
import { fullStepList, homeRows, homePreviewCount, interleaveByArea, nextFocusStep, orderFocusSteps } from '../focusStepOrder';
import type { FocusRecommendation } from '@/hooks/useFocusActionPlan';

const s = (id: string, concern: string, slot = 'later_today', status: FocusRecommendation['status'] = 'pending') =>
  ({ id, concern, slot, status, title: id, body: '', reason: null, route: null, category: null, action_id: null, focus_date: '2026-12-17' }) as FocusRecommendation;

describe('focus step order', () => {
  const recs = [s('w1', 'work'), s('w2', 'work'), s('w3', 'work'), s('m1', 'money'), s('m2', 'money', 'tonight', 'completed')];

  it('full list starts with exactly the rows home shows, so numbers match', () => {
    const preview = interleaveByArea(orderFocusSteps(recs, 15));
    const home = homeRows(preview, homePreviewCount(preview), nextFocusStep(preview));
    const { steps, next } = fullStepList(recs, 15);
    expect(steps.slice(0, home.length).map((r) => r.id)).toEqual(home.map((r) => r.id));
    expect(new Set(steps.map((r) => r.id)).size).toBe(recs.length);
    expect(next?.id).toBe(home.find((r) => r.status !== 'completed')?.id);
  });

  it('interleaves areas one at a time', () => {
    expect(interleaveByArea([s('a1', 'a'), s('a2', 'a'), s('b1', 'b')]).map((r) => r.id)).toEqual(['a1', 'b1', 'a2']);
  });
});
