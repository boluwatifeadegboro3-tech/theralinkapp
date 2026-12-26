import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen, waitFor } from '@/test/test-utils';

const h = vi.hoisted(() => ({
  recs: [] as Record<string, unknown>[],
  toRate: null as { id: string; action_title: string } | null,
  complete: vi.fn(), regenerate: vi.fn(), log: vi.fn(async () => 'c9'), answer: vi.fn(), notNow: vi.fn(), navigate: vi.fn(), checkedIn: true,
}));
vi.mock('react-router-dom', async (load) => ({ ...(await load<object>()), useNavigate: () => h.navigate }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'u1' } }) }));
vi.mock('@/hooks/useFocusAreas', () => ({ useFocusAreas: () => ({ ids: ['burnt_out'], customEntries: [], hasAny: true, loading: false, refresh: vi.fn() }) }));
vi.mock('@/hooks/useFocusActionPlan', () => ({ useFocusActionPlan: () => ({ data: h.recs, loading: false, generating: false, complete: h.complete, regeneratePlan: h.regenerate }) }));
vi.mock('@/hooks/useHasCheckedIn', () => ({ useHasCheckedIn: () => h.checkedIn }));
vi.mock('@/hooks/useHelpedStepTitles', () => ({ useHelpedStepTitles: () => new Set() }));
vi.mock('@/hooks/useActionCompletion', () => ({ useActionCompletion: () => ({ logCompletion: h.log }) }));
vi.mock('@/hooks/useStepToRate', () => ({ useStepToRate: () => ({ step: h.toRate, answer: h.answer, notNow: h.notNow }) }));

import { YourPathTodayCard } from '../YourPathTodayCard';

const rec = (id: string, title: string, over = {}) => ({ id, title, body: 'Why this one.', status: 'suggested', slot: 'right_now', route: null, concern: 'burnt out', category: null, duration_min: 2, severity: 1, ...over });

describe('Today\'s focus on Home', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    h.toRate = null; h.checkedIn = true;
    h.recs = [rec('a', 'Message one person'), rec('b', 'Ten minutes outside'), rec('c', 'Write it down')];
  });

  it('shows one step only, with every step one tap away, and no axe violations', async () => {
    const { container } = render(<YourPathTodayCard />);
    expect(screen.getAllByRole('heading', { level: 4 })).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: /See all/ }));
    expect(h.navigate).toHaveBeenCalledWith('/focus/steps');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('asks whether a finished step helped and saves the answer on that step', async () => {
    const { container } = render(<YourPathTodayCard />);
    const title = screen.getByRole('heading', { level: 4 }).textContent!;
    fireEvent.click(screen.getByRole('button', { name: `Mark done: ${title}` }));
    expect(h.complete).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('heading', { level: 4 })).toHaveTextContent(`Did "${title}" help?`);
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Not really' }));
    await waitFor(() => expect(h.answer).toHaveBeenCalledWith('c9', false));
    expect(screen.queryByText(/help\?$/)).toBeNull();
  });

  it('asks about an earlier step first, and "Not now" moves on without an answer', async () => {
    h.toRate = { id: 'y1', action_title: 'Take a walk' };
    render(<YourPathTodayCard />);
    expect(screen.getByRole('heading', { level: 4 })).toHaveTextContent('Take a walk');
    fireEvent.click(screen.getByRole('button', { name: 'Not now' }));
    await waitFor(() => expect(h.notNow).toHaveBeenCalledWith('y1'));
    expect(h.answer).not.toHaveBeenCalled();
  });

  it('starts with the check-in on the very first day', () => {
    h.checkedIn = false;
    render(<YourPathTodayCard />);
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    expect(h.navigate).toHaveBeenCalledWith('/check-in');
  });

  it('says that is enough once every step is done', async () => {
    h.recs = h.recs.map((r) => ({ ...r, status: 'completed' }));
    const { container } = render(<YourPathTodayCard />);
    expect(screen.getByRole('heading', { level: 4 })).toHaveTextContent("That's enough for today.");
    fireEvent.click(screen.getByRole('button', { name: /Shape more steps/ }));
    expect(h.regenerate).toHaveBeenCalled();
    expect(await axe(container)).toHaveNoViolations();
  });
});
