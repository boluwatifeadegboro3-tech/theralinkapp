import { describe, it, expect, vi, beforeEach } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen, fireEvent, waitFor } from '@/test/test-utils';
import { Route, Routes } from 'react-router-dom';

const mockUser = vi.hoisted(() => ({ id: 'test-user' }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: mockUser, profile: null, loading: false }) }));

const state = vi.hoisted(() => ({
  plans: [] as unknown[],
  days: [] as unknown[],
  upserts: [] as { table: string; row: Record<string, unknown>; kind: string }[],
}));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: (table: string) => {
      const saved = (row: Record<string, unknown>) => ({ select: () => ({ single: () => Promise.resolve({ data: { id: 'plan-1', area: 'anxiety-fear', status: 'active', started_at: '2026-12-25T00:00:00Z', ...row }, error: null }) }) });
      return {
        select: () => ({ eq: () => Promise.resolve({ data: table === 'user_daily_plans' ? state.plans : state.days, error: null }) }),
        insert: (row: Record<string, unknown>) => { state.upserts.push({ table, row, kind: 'insert' }); return saved(row); },
        update: (row: Record<string, unknown>) => { state.upserts.push({ table, row, kind: 'update' }); return { eq: () => saved(row) }; },
        upsert: (row: Record<string, unknown>) => { state.upserts.push({ table, row, kind: 'upsert' }); return Promise.resolve({ error: null }); },
      };
    },
  },
}));

import { act } from '@testing-library/react';
import { runBackOverride } from '@/lib/backOverride';
import DailyPlanPage from '../DailyPlanPage';
import { localDate } from '@/lib/dailyPlan';

const renderAt = (path: string) =>
  render(<Routes><Route path="/plan/:area" element={<DailyPlanPage />} /></Routes>, { initialEntries: [path] });
const mainOf = (c: HTMLElement) => c.querySelector('main') as HTMLElement;

describe('Daily plan page', () => {
  beforeEach(() => { state.plans = []; state.days = []; state.upserts = []; });

  it('shows the set-up questions with no axe violations, and starts the plan with the person\'s answers', async () => {
    const { container } = renderAt('/plan/anxiety-fear');
    expect(await screen.findByText('Make it yours · 1 of 3')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Work or study' }));
    expect(screen.getByRole('button', { name: 'Work or study' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByLabelText('What would you like to be able to do?')).not.toBeInTheDocument();
    expect(await axe(mainOf(container))).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    fireEvent.change(screen.getByLabelText('What would you like to be able to do?'), { target: { value: 'speak up in meetings' } });
    expect(await axe(mainOf(container))).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    // Stepping back keeps every answer.
    act(() => { runBackOverride(); });
    expect(screen.getByLabelText('What would you like to be able to do?')).toHaveValue('speak up in meetings');
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(await axe(mainOf(container))).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Start Day 1' }));
    await waitFor(() => expect(state.upserts[0]?.table).toBe('user_daily_plans'));
    expect(state.upserts[0]).toMatchObject({ kind: 'insert', row: { area: 'anxiety-fear', status: 'active', answers: { situation: 'work or study', goal: 'speak up in meetings' } } });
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

  it('saves changed answers on an existing plan by updating it (never an upsert)', async () => {
    state.plans = [{ id: 'plan-1', area: 'anxiety-fear', status: 'active', started_at: '2026-12-25', answers: { situation: 'nights', goal: '', time: '8' } }];
    renderAt('/plan/anxiety-fear?setup=1');
    fireEvent.click(await screen.findByRole('button', { name: 'Social situations' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save my answers' }));
    await waitFor(() => expect(state.upserts[0]).toMatchObject({ table: 'user_daily_plans', kind: 'update' }));
  });

  it('shows a "day done" card with tomorrow once every step is ticked, with no axe violations', async () => {
    state.plans = [{ id: 'plan-1', area: 'anxiety-fear', status: 'active', started_at: '2026-12-25', answers: {} }];
    state.days = [{ day_number: 1, done_steps: ['morning', 'action', 'evening'], evening_note: 'ok', first_done_on: localDate() }];
    const { container } = renderAt('/plan/anxiety-fear');
    expect(await screen.findByText('Day 1 done')).toBeInTheDocument();
    expect(screen.getByText('Day 2')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Back to Home/ })).toHaveAttribute('href', '/dashboard');
    expect(await axe(mainOf(container))).toHaveNoViolations();
  });
});
