import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act } from '@testing-library/react';
import { axe } from 'jest-axe';
import { render, screen, fireEvent, waitFor } from '@/test/test-utils';
import { Route, Routes } from 'react-router-dom';

const mockUser = vi.hoisted(() => ({ id: 'test-user' }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: mockUser, profile: null, loading: false }) }));

const state = vi.hoisted(() => ({
  plans: [] as Record<string, unknown>[],
  days: [] as unknown[],
  writes: [] as { table: string; row: Record<string, unknown>; kind: string }[],
  asked: [] as Record<string, unknown>[],
  answers: {} as Record<string, unknown>,
}));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: (table: string) => {
      const saved = (row: Record<string, unknown>) => ({ select: () => ({ single: () => Promise.resolve({ data: { id: 'plan-1', area: 'anxiety-fear', status: 'active', started_at: '2026-12-25', answers: {}, outline: null, ...state.plans[0], ...row }, error: null }) }) });
      const read = () => Promise.resolve({ data: table === 'user_daily_plans' ? state.plans : state.days, error: null });
      return {
        select: () => ({ eq: () => Object.assign(read(), { maybeSingle: () => Promise.resolve({ data: null, error: null }) }) }),
        insert: (row: Record<string, unknown>) => { state.writes.push({ table, row, kind: 'insert' }); return saved(row); },
        update: (row: Record<string, unknown>) => { state.writes.push({ table, row, kind: 'update' }); return { eq: () => saved(row) }; },
        upsert: (row: Record<string, unknown>) => { state.writes.push({ table, row, kind: 'upsert' }); return Promise.resolve({ error: null }); },
      };
    },
  },
}));
vi.mock('@/lib/invokeFn', () => ({
  invokeFn: (_: string, body: Record<string, unknown>) => { state.asked.push(body); return Promise.resolve({ data: state.answers[body.kind as string] ?? {}, error: null }); },
}));

import { runBackOverride } from '@/lib/backOverride';
import DailyPlanPage from '../DailyPlanPage';
import { forgetAskedSteps } from '@/hooks/useDailyPlan';
import { DAILY_PLANS } from '@/config/dailyPlans';
import { PLAN_STORIES } from '@/config/dailyPlans/stories';
import i18n from '@/i18n';
import { appLanguageOf } from '@/lib/languages';
import { localDate } from '@/lib/dailyPlan';

const renderAt = (path: string) =>
  render(<Routes><Route path="/plan/:area" element={<DailyPlanPage />} /><Route path="/dashboard" element={<p>Home</p>} /></Routes>, { initialEntries: [path] });
const mainOf = (c: HTMLElement) => c.querySelector('main') as HTMLElement;
const STORY = 'I went quiet in the meeting, then went over it in bed.';
const own = (extra = {}) => ({ id: 'plan-1', area: 'anxiety-fear', status: 'active', started_at: '2026-12-25', answers: { story: STORY, when: 'Monday at 11', goal: 'speak up' }, outline: null, ...extra });
const STEP = { title: 'Ask one question early.', why: 'You told us you went quiet in the meeting. Waiting makes it harder.', said: 'went quiet in the meeting', short: 'Waiting makes it harder.', when: 'Before your 11:00 meeting', lines: [{ text: 'Write your question now.', write: true }, { text: 'Ask it in the first ten minutes.' }] };
const day = (day_number: number, extra = {}) => ({ day_number, done_steps: [], evening_note: null, first_done_on: '2026-01-01', outcome: 'expected', step: null, ...extra });
const dayWrites = () => state.writes.filter((w) => w.table === 'user_daily_plan_days').map((w) => w.row);

describe('4-week plan page', () => {
  beforeEach(() => { state.plans = []; state.days = []; state.writes = []; state.asked = []; state.answers = {}; forgetAskedSteps(); });

  it('every plan asks for one real moment', () => {
    expect(Object.keys(DAILY_PLANS).filter((area) => !PLAN_STORIES[area])).toEqual([]);
  });

  it('asks what happened, when it could come back and what they want, then shows the four weeks', async () => {
    state.answers.outline = { weeks: ['See what makes you go quiet', 'Say one small thing', 'Let the meeting go', 'Keep going'] };
    const { container } = renderAt('/plan/anxiety-fear');
    fireEvent.change(await screen.findByLabelText('Tell us about the last time anxiety got in the way.'), { target: { value: STORY } });
    expect(await axe(mainOf(container))).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    fireEvent.change(screen.getByLabelText('When could it happen again?'), { target: { value: 'Monday at 11' } });
    // Stepping back keeps every answer.
    act(() => { runBackOverride(); });
    expect(screen.getByLabelText('Tell us about the last time anxiety got in the way.')).toHaveValue(STORY);
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByLabelText('When could it happen again?')).toHaveValue('Monday at 11');
    fireEvent.change(screen.getByLabelText('What would you like to be able to do?'), { target: { value: 'speak up' } });
    expect(await axe(mainOf(container))).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Make my plan' }));
    expect(await screen.findByText('See what makes you go quiet')).toBeInTheDocument();
    expect(state.writes[0]).toMatchObject({ kind: 'insert', table: 'user_daily_plans', row: { area: 'anxiety-fear', answers: { story: STORY, when: 'Monday at 11', goal: 'speak up' }, outline: { weeks: ['See what makes you go quiet', 'Say one small thing', 'Let the meeting go', 'Keep going'] } } });
    expect(await axe(mainOf(container))).toHaveNoViolations();
  });

  it('shows human help, saves nothing and asks no AI when the story needs a person', async () => {
    const { container } = renderAt('/plan/anxiety-fear');
    fireEvent.change(await screen.findByLabelText('Tell us about the last time anxiety got in the way.'), { target: { value: 'I want to kill myself' } });
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(await screen.findByRole('link', { name: 'Get urgent human support' })).toHaveAttribute('href', '/get-help');
    expect(state.asked).toEqual([]);
    expect(state.writes).toEqual([]);
    expect(await axe(mainOf(container))).toHaveNoViolations();
  });

  it('changes an existing plan by updating it, keeping the older answers', async () => {
    state.plans = [own({ answers: { situation: 'nights', goal: '', time: '8' } })];
    renderAt('/plan/anxiety-fear?setup=1');
    expect(await screen.findByLabelText('Tell us about the last time anxiety got in the way.')).toHaveValue('nights');
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    fireEvent.click(screen.getByRole('button', { name: 'Make my plan' }));
    await waitFor(() => expect(state.writes[0]).toMatchObject({ table: 'user_daily_plans', kind: 'update', row: { answers: { situation: 'nights', time: '8', story: 'nights' } } }));
  });

  it('writes today\'s step from their words, picks the words out, and saves what they write in it', async () => {
    state.plans = [own()];
    state.answers.step = { step: STEP };
    const { container } = renderAt('/plan/anxiety-fear');
    expect(await screen.findByRole('heading', { name: 'Ask one question early.' })).toBeInTheDocument();
    expect(container.querySelector('mark')).toHaveTextContent('went quiet in the meeting');
    expect(dayWrites()[0]).toMatchObject({ day_number: 1, step: { title: STEP.title, date: localDate() } });
    expect(await axe(mainOf(container))).toHaveNoViolations();
    fireEvent.change(screen.getByLabelText('Write your question now.'), { target: { value: 'What is due Friday?' } });
    fireEvent.click(screen.getByRole('button', { name: 'I tried it' }));
    expect(await screen.findByRole('heading', { name: 'How did it go?' })).toBeInTheDocument();
    expect(dayWrites().slice(-1)[0]).toMatchObject({ step: { written: 'What is due Friday?' } });
  });

  it('uses the written plan in the same layout when AI gives nothing', async () => {
    state.plans = [own()];
    renderAt('/plan/anxiety-fear');
    const first = DAILY_PLANS['anxiety-fear'].days[0];
    expect(await screen.findByRole('heading', { name: first.title })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'I tried it' })).toBeInTheDocument();
  });

  it('gives a smaller step on a hard day', async () => {
    state.plans = [own()];
    state.answers = { step: { step: STEP }, easier: { step: { ...STEP, title: 'Nod once.', why: 'Small still counts.', said: '', lines: [{ text: 'Pick someone easy.' }] } } };
    renderAt('/plan/anxiety-fear');
    fireEvent.click(await screen.findByRole('button', { name: 'Make it easier today' }));
    expect(await screen.findByRole('heading', { name: 'Nod once.' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Not today' }));
    expect(await screen.findByRole('radio', { name: "I didn't get to it" })).toBeChecked();
  });

  it('saves how it went, then writes and shows the next step', async () => {
    state.plans = [own()];
    state.days = [day(1, { first_done_on: null, outcome: null, step: { ...STEP, date: localDate(), language: appLanguageOf(i18n.language) } })];
    state.answers.step = { step: { ...STEP, title: 'Try one question again.' } };
    const { container } = renderAt('/plan/anxiety-fear');
    fireEvent.click(await screen.findByRole('button', { name: 'I tried it' }));
    fireEvent.click(await screen.findByRole('radio', { name: 'Easier than I feared' }));
    fireEvent.change(screen.getByLabelText('What happened?'), { target: { value: 'My voice shook' } });
    expect(await axe(mainOf(container))).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('Try one question again.')).toBeInTheDocument();
    expect(dayWrites()[0]).toMatchObject({ day_number: 1, outcome: 'easier', evening_note: 'My voice shook', first_done_on: localDate() });
    expect(state.asked.slice(-1)[0]).toMatchObject({ kind: 'step', day: 2, past: [{ day: 1, outcome: 'easier', note: 'My voice shook' }] });
    expect(await axe(mainOf(container))).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(await screen.findByText('Home')).toBeInTheDocument();
  });

  it('shows human help instead of the next step when the note needs a person', async () => {
    state.plans = [own()];
    state.days = [day(1, { first_done_on: null, outcome: null, step: { ...STEP, date: localDate(), language: appLanguageOf(i18n.language) } })];
    renderAt('/plan/anxiety-fear');
    fireEvent.click(await screen.findByRole('button', { name: 'I tried it' }));
    fireEvent.click(await screen.findByRole('radio', { name: 'Harder than I feared' }));
    fireEvent.change(screen.getByLabelText('What happened?'), { target: { value: 'I want to kill myself' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByRole('heading', { name: 'Please talk to a person first.' })).toBeInTheDocument();
    expect(state.asked).toEqual([]);
    // What they wrote is still kept.
    expect(dayWrites()[0]).toMatchObject({ evening_note: 'I want to kill myself' });
  });

  it('looks back after a week and lets them choose what the next one is about', async () => {
    state.plans = [own()];
    state.days = Array.from({ length: 7 }, (_, i) => day(i + 1));
    state.answers.review = { review: { changed: 'You asked a question.', helped: 'Writing it down.', hard: '', next: 'the night before' } };
    const { container } = renderAt('/plan/anxiety-fear');
    expect(await screen.findByRole('heading', { name: 'Your first week' })).toBeInTheDocument();
    expect(await screen.findByText('Writing it down.')).toBeInTheDocument();
    expect(screen.queryByText('Still hard')).not.toBeInTheDocument();
    expect(await axe(mainOf(container))).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Something else matters more' }));
    fireEvent.change(screen.getByLabelText('What should next week be about?'), { target: { value: 'Calls with my boss' } });
    expect(await axe(mainOf(container))).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    await waitFor(() => {
      const outline = state.writes.filter((w) => w.table === 'user_daily_plans').slice(-1)[0]?.row.outline as { weeks: string[]; reviews: Record<string, { agreed: boolean }> };
      expect(outline?.weeks[1]).toBe('Calls with my boss');
      expect(outline?.reviews['1'].agreed).toBe(true);
    });
  });

  it('keeps earlier days, notes included, and ends with a look back', async () => {
    state.plans = [own({ answers: {} })];
    state.days = [day(1, { outcome: null, evening_note: 'It came before work' }), day(28)];
    renderAt('/plan/anxiety-fear?day=1');
    expect(await screen.findByText('It came before work')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: 'Back to today' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Finish my plan' }));
    await waitFor(() => expect(state.writes.slice(-1)[0]).toMatchObject({ kind: 'update', row: { status: 'finished' } }));
  });
});
