import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen, waitFor } from '@/test/test-utils';

const h = vi.hoisted(() => ({
  recs: [] as Record<string, unknown>[],
  plan: { generating: false, failed: false }, reload: vi.fn(),
  toRate: null as { id: string; action_title: string } | null,
  areas: { ids: ['burnt_out'] as string[], customEntries: [] as string[], context: { burnt_out: 'Covering two jobs since March.' } as Record<string, string> | null },
  update: vi.fn(), invoke: vi.fn(async () => ({})),
  complete: vi.fn(), regenerate: vi.fn(), log: vi.fn(async () => 'c9'), answer: vi.fn(), notNow: vi.fn(), navigate: vi.fn(), checkedIn: true,
}));
vi.mock('react-router-dom', async (load) => ({ ...(await load<object>()), useNavigate: () => h.navigate }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'u1' } }) }));
vi.mock('@/hooks/useFocusAreas', () => ({ useFocusAreas: () => ({ ...h.areas, hasAny: h.areas.ids.length + h.areas.customEntries.length > 0, loading: false, refresh: vi.fn() }) }));
vi.mock('@/hooks/useLinkedTherapist', () => ({ useLinkedTherapist: () => ({ therapistClientId: null, hasTherapist: false, loading: false }) }));
vi.mock('@/lib/invokeFn', () => ({ invokeFn: h.invoke }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    functions: { invoke: vi.fn(async () => ({})) },
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { focus_area_context: { __my_day: 'Up at six.', old_area: 'Earlier words.' } }, error: null }) }) }),
      update: (values: unknown) => { h.update(values); return { eq: () => ({ select: async () => ({ data: [{ id: 'u1' }], error: null }) }) }; },
    }),
  },
}));
vi.mock('@/hooks/useFocusActionPlan', () => ({ useFocusActionPlan: () => ({ data: h.recs, loading: false, ...h.plan, reload: h.reload, complete: h.complete, regeneratePlan: h.regenerate }) }));
vi.mock('@/hooks/useHasCheckedIn', () => ({ useHasCheckedIn: () => h.checkedIn }));
vi.mock('@/hooks/useHelpedStepTitles', () => ({ useHelpedStepTitles: () => new Set() }));
vi.mock('@/hooks/useActionCompletion', () => ({ useActionCompletion: () => ({ logCompletion: h.log }) }));
vi.mock('@/hooks/useStepToRate', () => ({ useStepToRate: () => ({ step: h.toRate, answer: h.answer, notNow: h.notNow }) }));

import { YourPathTodayCard } from '../YourPathTodayCard';

const rec = (id: string, title: string, over = {}) => ({ id, title, body: 'Why this one.', status: 'suggested', slot: 'right_now', route: null, concern: 'burnt out', category: null, duration_min: 2, severity: 1, ...over });

describe('Today\'s focus on Home', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    h.toRate = null; h.checkedIn = true; h.plan = { generating: false, failed: false };
    h.areas = { ids: ['burnt_out'], customEntries: [], context: { burnt_out: 'Covering two jobs since March.' } };
    h.recs = [rec('a', 'Message one person'), rec('b', 'Ten minutes outside'), rec('c', 'Write it down')];
  });

  it('shows one step only, with every step one tap away, and no axe violations', async () => {
    const { container } = render(<YourPathTodayCard />);
    expect(screen.getAllByRole('heading', { level: 4 })).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: /See all/ }));
    expect(h.navigate).toHaveBeenCalledWith('/focus/steps');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('says the steps are being made instead of leaving a gap', () => {
    h.recs = []; h.plan = { generating: true, failed: false };
    render(<YourPathTodayCard />);
    expect(screen.getByRole('heading', { level: 4 })).toHaveTextContent('Your steps for today are being made.');
  });

  it('says when the steps could not be made and offers another try', async () => {
    h.recs = []; h.plan = { generating: false, failed: true };
    const { container } = render(<YourPathTodayCard />);
    expect(screen.getByRole('heading', { level: 4 })).toHaveTextContent("Today's steps could not be made.");
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(h.reload).toHaveBeenCalledTimes(1);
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

  it('asks what is happening with a tapped topic and builds the steps only from those words', async () => {
    h.areas = { ids: [], customEntries: [], context: {} };
    const { container } = render(<YourPathTodayCard />);
    expect(screen.queryByRole('button', { name: 'Continue' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Work' }));
    const box = await screen.findByRole('textbox', { name: "What's happening right now with this?" });
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.change(box, { target: { value: 'My manager moved the deadline to Friday.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    await waitFor(() => expect(h.invoke).toHaveBeenCalledWith('generate-focus-plan', expect.objectContaining({ force: true, life_experiences: ['work_stressing_me'] })));
    expect(h.update).toHaveBeenCalledWith(expect.objectContaining({
      life_experiences: ['work_stressing_me'],
      focus_area_context: { __my_day: 'Up at six.', work_stressing_me: 'My manager moved the deadline to Friday.' },
    }));
  });

  it('leaves a tapped topic unchosen when nothing is written about it', async () => {
    h.areas = { ids: [], customEntries: [], context: {} };
    render(<YourPathTodayCard />);
    fireEvent.click(screen.getByRole('button', { name: 'Grief' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Back' }));
    expect(await screen.findByRole('button', { name: 'Grief' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.queryByRole('button', { name: 'Continue' })).toBeNull();
  });

  it('asks before showing steps when areas were chosen with nothing written about them', async () => {
    h.areas = { ids: ['burnt_out'], customEntries: [], context: {} };
    render(<YourPathTodayCard />);
    expect(screen.queryByRole('heading', { level: 4 })).toBeNull();
    const box = screen.getByRole('textbox', { name: "What's happening right now with this?" });
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();
    fireEvent.change(box, { target: { value: 'No day off in three weeks.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    await waitFor(() => expect(h.update).toHaveBeenCalledWith(expect.objectContaining({
      focus_area_context: { __my_day: 'Up at six.', old_area: 'Earlier words.', burnt_out: 'No day off in three weeks.' },
    })));
    expect(h.update.mock.calls[0][0]).not.toHaveProperty('life_experiences');
  });

  it('does not ask again while what was written is still being read', () => {
    h.areas = { ids: ['burnt_out'], customEntries: [], context: null };
    render(<YourPathTodayCard />);
    expect(screen.getAllByRole('heading', { level: 4 })).toHaveLength(1);
  });
});
