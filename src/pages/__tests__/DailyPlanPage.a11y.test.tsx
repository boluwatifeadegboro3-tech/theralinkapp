import { describe, it, expect, vi, beforeEach } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen, fireEvent, waitFor } from '@/test/test-utils';
import { Route, Routes } from 'react-router-dom';

const mockUser = vi.hoisted(() => ({ id: 'test-user' }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: mockUser, profile: null, loading: false }) }));

const state = vi.hoisted(() => ({
  plans: [] as unknown[],
  days: [] as unknown[],
  upserts: [] as { table: string; row: Record<string, unknown> }[],
}));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: (table: string) => ({
      select: () => ({ eq: () => Promise.resolve({ data: table === 'user_daily_plans' ? state.plans : state.days, error: null }) }),
      upsert: (row: Record<string, unknown>) => {
        state.upserts.push({ table, row });
        const saved = { id: 'plan-1', status: 'active', started_at: '2026-12-25T00:00:00Z', ...row };
        return Object.assign(Promise.resolve({ error: null }), { select: () => ({ single: () => Promise.resolve({ data: saved, error: null }) }) });
      },
    }),
  },
}));

import DailyPlanPage from '../DailyPlanPage';

const renderAt = (path: string) =>
  render(<Routes><Route path="/plan/:area" element={<DailyPlanPage />} /></Routes>, { initialEntries: [path] });
const mainOf = (c: HTMLElement) => c.querySelector('main') as HTMLElement;

describe('Daily plan page', () => {
  beforeEach(() => { state.plans = []; state.days = []; state.upserts = []; });

  it('shows the set-up questions with no axe violations, and starts the plan with the person\'s answers', async () => {
    const { container } = renderAt('/plan/anxiety-fear');
    expect(await screen.findByRole('heading', { name: 'Make it yours' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Work or study' }));
    expect(screen.getByRole('button', { name: 'Work or study' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.change(screen.getByLabelText('What would you like to be able to do?'), { target: { value: 'speak up in meetings' } });
    expect(await axe(mainOf(container))).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Start Day 1' }));
    await waitFor(() => expect(state.upserts[0]?.table).toBe('user_daily_plans'));
    expect(state.upserts[0].row).toMatchObject({ area: 'anxiety-fear', status: 'active', answers: { situation: 'work or study', goal: 'speak up in meetings' } });
  });

  it('shows today\'s steps with the person\'s own words, with no axe violations, and saves a tick', async () => {
    state.plans = [{ id: 'plan-1', area: 'anxiety-fear', status: 'active', started_at: '2026-12-25', answers: { situation: 'presenting', goal: 'speak up in meetings', time: '7' } }];
    const { container } = renderAt('/plan/anxiety-fear');
    expect(await screen.findByRole('heading', { name: /Day 1/ })).toBeInTheDocument();
    expect(screen.getAllByText('presenting').length).toBeGreaterThan(0);
    const morning = screen.getByRole('checkbox', { name: /Morning/ });
    expect(morning).toHaveAttribute('aria-checked', 'false');
    fireEvent.change(screen.getByLabelText('Your answer'), { target: { value: 'It showed up before the meeting' } });
    expect(await axe(mainOf(container))).toHaveNoViolations();
    fireEvent.click(morning);
    expect(morning).toHaveAttribute('aria-checked', 'true');
    await waitFor(() => expect(state.upserts.some((u) => u.table === 'user_daily_plan_days')).toBe(true));
    expect(state.upserts.find((u) => u.table === 'user_daily_plan_days')?.row).toMatchObject({ plan_id: 'plan-1', day_number: 1, done_steps: ['morning'] });
  });
});
