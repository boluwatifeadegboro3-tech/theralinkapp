import { describe, it, expect } from 'vitest';
import { remapRoute, type FocusRecommendation } from '@/hooks/useFocusActionPlan';

function rec(overrides: Partial<FocusRecommendation>): FocusRecommendation {
  return {
    id: 'rec-1',
    slot: 'right_now',
    action_id: null,
    title: '',
    body: '',
    category: null,
    reason: null,
    route: null,
    status: 'pending',
    focus_date: '2024-01-01',
    ...overrides,
  };
}

describe('remapRoute', () => {
  it('opens the composer instead of history for a writing step', () => {
    const result = remapRoute(
      rec({ title: 'Write down how the day went', category: 'journal', route: '/history' }),
    );
    expect(result.route).toBe('/journal/new');
  });

  it('still redirects a fabricated "/checkin/history" suggestion to the journal composer', () => {
    const result = remapRoute(
      rec({ title: 'Jot down what happened', category: 'journal', route: '/checkin/history' }),
    );
    expect(result.route).toBe('/journal/new');
  });

  it('still redirects a fabricated "/check-in/history" suggestion to the journal composer', () => {
    const result = remapRoute(
      rec({ title: 'Note it down', category: 'journal', route: '/check-in/history' }),
    );
    expect(result.route).toBe('/journal/new');
  });

  it('leaves a non-writing action pointed at /history alone', () => {
    const result = remapRoute(
      rec({ title: 'Look back at how your week went', route: '/history' }),
    );
    expect(result.route).toBe('/history');
  });

  it('gives a real-life step without a route its own execution workspace', () => {
    expect(remapRoute(rec({ id: 'walk-1', title: 'Take a short walk' })).route).toBe('/focus/action/walk-1');
  });

  it('replaces a generic toolkit destination with the specific step workspace', () => {
    expect(remapRoute(rec({ id: 'step-2', route: '/tools' })).route).toBe('/focus/action/step-2');
  });

  it('opens a known exercise directly even when its old address is stored', () => {
    expect(remapRoute(rec({ route: '/tools/worry-tree?from=right_now&step=rec-1' })).route)
      .toBe('/tools?from=right_now&step=rec-1&tool=worry-tree');
  });
});
