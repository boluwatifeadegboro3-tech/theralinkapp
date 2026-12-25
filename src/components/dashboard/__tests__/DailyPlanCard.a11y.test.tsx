import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';

vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'u1' }, profile: null, loading: false }) }));
const state = vi.hoisted(() => ({ plans: [] as unknown[], fail: false }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: (table: string) => ({
      select: () => ({ eq: () => Promise.resolve(state.fail ? { data: null, error: { message: 'x' } } : { data: table === 'user_daily_plans' ? state.plans : [{ day_number: 1, done_steps: ['morning'], evening_note: null, first_done_on: localDate() }], error: null }) }),
    }),
  },
}));

import { DailyPlanCard } from '../DailyPlanCard';
import { localDate } from '@/lib/dailyPlan';

describe('DailyPlanCard', () => {
  it('shows nothing until a plan is set up', async () => {
    state.plans = []; state.fail = false;
    const { container } = render(<DailyPlanCard />);
    await new Promise((r) => setTimeout(r, 20));
    expect(container).toBeEmptyDOMElement();
  });

  it('shows the active plan\'s day and progress with no axe violations', async () => {
    state.plans = [{ id: 'p1', area: 'sleep-rest', status: 'active', started_at: '2026-12-25', answers: {} }]; state.fail = false;
    const { container } = render(<DailyPlanCard />);
    const link = await screen.findByRole('link', { name: /Your 4-week sleep plan/ });
    expect(link).toHaveAttribute('href', '/plan/sleep-rest');
    expect(screen.getByText('1 of 3 done today')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('says so when the plan cannot be read', async () => {
    state.fail = true;
    render(<DailyPlanCard />);
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });
});
