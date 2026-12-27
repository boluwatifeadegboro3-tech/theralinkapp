import { beforeEach, describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';

const user = vi.hoisted(() => ({ id: 'u1' }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user, profile: null, loading: false }) }));
const state = vi.hoisted(() => ({ plans: [] as unknown[], days: [] as unknown[], fail: false, answer: {} as unknown }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: (table: string) => ({
      select: () => ({ eq: () => Promise.resolve(state.fail ? { data: null, error: { message: 'x' } } : { data: table === 'user_daily_plans' ? state.plans : state.days, error: null }) }),
      upsert: () => Promise.resolve({ error: null }),
    }),
  },
}));
vi.mock('@/lib/invokeFn', () => ({ invokeFn: () => Promise.resolve({ data: state.answer, error: null }) }));

import { DailyPlanCard } from '../DailyPlanCard';
import { forgetAskedSteps } from '@/hooks/useDailyPlan';
import { localDate } from '@/lib/dailyPlan';

const plan = (extra = {}) => ({ id: 'p1', area: 'sleep-rest', status: 'active', started_at: '2026-12-25', answers: {}, outline: null, ...extra });

describe('DailyPlanCard', () => {
  beforeEach(() => { state.plans = []; state.days = []; state.fail = false; state.answer = {}; forgetAskedSteps(); });

  it('shows nothing until a plan is set up', async () => {
    const { container } = render(<DailyPlanCard />);
    await new Promise((r) => setTimeout(r, 20));
    expect(container).toBeEmptyDOMElement();
  });

  it('shows today\'s step with one button and no axe violations', async () => {
    state.plans = [plan()];
    const { container } = render(<DailyPlanCard />);
    expect(await screen.findByRole('link', { name: "Open today's step" })).toHaveAttribute('href', '/plan/sleep-rest');
    expect(screen.getByRole('heading', { name: 'Your 4-week sleep plan' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows the step written from the person\'s own words', async () => {
    state.plans = [plan({ answers: { story: 'I scroll till 2am', when: 'every night' } })];
    state.answer = { step: { title: 'Your phone sleeps in the kitchen tonight.', why: 'You said you scroll till 2am.', said: 'scroll till 2am', short: 'Nothing to reach for.', when: 'Before bed', lines: [{ text: 'Leave it there.' }] } };
    render(<DailyPlanCard />);
    expect(await screen.findByText('Your phone sleeps in the kitchen tonight.')).toBeInTheDocument();
    expect(screen.getByText('Before bed')).toBeInTheDocument();
  });

  it('says when today is done, and when a week is ready to look back on', async () => {
    state.plans = [plan()];
    state.days = [{ day_number: 1, done_steps: [], evening_note: null, first_done_on: localDate(), outcome: 'easier', step: null }];
    const { unmount } = render(<DailyPlanCard />);
    expect(await screen.findByText('Your next step opens tomorrow.')).toBeInTheDocument();
    unmount();
    state.days = [{ day_number: 7, done_steps: [], evening_note: null, first_done_on: '2026-01-01', outcome: 'easier', step: null }];
    render(<DailyPlanCard />);
    expect(await screen.findByRole('link', { name: 'See what changed' })).toBeInTheDocument();
  });

  it('says so when the plan cannot be read', async () => {
    state.fail = true;
    render(<DailyPlanCard />);
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });
});
