import { axe } from 'jest-axe';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@/test/test-utils';
import { localDay } from '@/lib/realExercise';

const h = vi.hoisted(() => ({ rows: [] as Record<string, unknown>[], fail: false, saved: [] as Record<string, unknown>[], auth: { user: { id: 'u1' } } }));
vi.mock('@/lib/auth', async (orig) => ({ ...(await orig<object>()), useAuth: () => h.auth }));
vi.mock('@/lib/notifySaveFailed', () => ({ notifySaveFailed: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => {
  const query = (table: string) => {
    let types: string[] = []; let change: Record<string, unknown> | null = null;
    const q: Record<string, unknown> = {};
    for (const m of ['select', 'is', 'order', 'limit', 'lte', 'gte', 'in', 'maybeSingle', 'single']) q[m] = () => q;
    q.eq = (c: string, v: string) => { if (c === 'tool_type') types = [v]; return q; };
    q.in = (c: string, v: string[]) => { if (c === 'tool_type') types = v; return q; };
    q.insert = (row: Record<string, unknown>) => { change = row; return q; };
    q.update = (row: Record<string, unknown>) => { change = row; return q; };
    q.then = (ok: (r: unknown) => unknown) => {
      if (table !== 'user_tool_entries') return Promise.resolve({ data: [], error: null }).then(ok);
      if (h.fail) return Promise.resolve({ data: null, error: { message: 'offline' } }).then(ok);
      if (change) { h.saved.push(change); return Promise.resolve({ data: [{ id: 'e1' }], error: null }).then(ok); }
      return Promise.resolve({ data: h.rows.filter((r) => !types.length || types.includes(String(r.tool_type))), error: null }).then(ok);
    };
    return q;
  };
  return { supabase: { from: query, rpc: () => Promise.resolve({ data: [], error: null }), functions: { invoke: () => Promise.resolve({ data: null, error: null }) }, auth: { getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } };
});

import { RealExerciseView } from '../RealExerciseView';
import { SleepDiaryView } from '../SleepDiaryView';
import { FollowUpCard } from '../FollowUpCard';
import { REAL_EXERCISES } from '@/config/realExercises';
import { keepsNothing } from '@/lib/privateExercises';
import { notifySaveFailed } from '@/lib/notifySaveFailed';

const button = (name: string | RegExp) => screen.findByRole('button', { name });
beforeEach(() => { h.rows = []; h.fail = false; h.saved = []; vi.mocked(notifySaveFailed).mockClear(); });

describe('exercises people take into real life', () => {
  it.each([
    ['relapse-prevention', 'relapse_prevention', { triggers: ['A difficult weekend'], earlyWarningSignals: ['Missing lunch'], copingStrategies: ['Call Jo'], supportContacts: ['My sister'], commitments: 'Reach out early' }],
    ['session-prep', 'session_prep', { week_events: 'A difficult weekend', how_felt: 'Worried', bring_to_session: 'Work', questions_for_therapist: 'Where can I start?' }],
    ['trigger-tracker', 'trigger_tracker', { situation: 'A difficult weekend', emotion: 'Sad', intensity: 7, response: 'Called Jo' }],
    ['weekly-reflection', 'weekly_reflection', { went_well: 'A difficult weekend', challenged: 'Work', do_over: 'Ask for help' }],
    ['self-soothing', 'self_soothing_kit', { sight: ['A difficult weekend'], touch: ['A soft blanket'] }],
    ['safe-place', 'safe_place', { name: 'A difficult weekend', senses: { see: 'The sea', hear: 'Waves' } }],
  ])('opens earlier %s words without overwriting them', async (id, type, data) => {
    h.rows = [{ id: 'old', tool_type: type, completed_at: new Date().toISOString(), entry_data: data }];
    const { container } = render(<RealExerciseView id={id as string} title="Saved exercise" />);
    await screen.findByText('A difficult weekend');
    const words = Object.values(data as object).flatMap((v) => typeof v === 'object' && !Array.isArray(v) ? Object.values(v) : v);
    words.forEach((word) => expect(screen.getByText(String(word))).toBeInTheDocument());
    expect(h.saved).toEqual([]);
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(await button('Begin'));
    expect(h.saved).toEqual([]);
    expect(h.rows[0].entry_data).toEqual(data);
  });

  it('goes from why, to a question, to a saved plan with a time to ask, without violations', async () => {
    const { container } = render(<RealExerciseView id="mood-morning-start" title="Morning start" />);
    const begin = await button('Begin');
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(begin);
    for (let i = 0; i < 8 && !screen.queryByRole('button', { name: 'Save my plan' }); i++) {
      screen.queryAllByRole('textbox').forEach((box) => fireEvent.change(box, { target: { value: 'Open the curtains' } }));
      screen.queryAllByRole('group').forEach((g) => { const chip = g.querySelector('button[aria-pressed="false"]'); if (chip) fireEvent.click(chip); });
      expect(await axe(container)).toHaveNoViolations();
      fireEvent.click(await button('Next'));
    }
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(await button('Save my plan'));
    await screen.findByText('Saved. We will ask you how it went');
    expect(h.saved[0]).toMatchObject({ follow_up_at: expect.any(String) });
    expect(h.saved[0].completed_at).toBeUndefined();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('keeps the plan on screen when it cannot be saved', async () => {
    h.rows = [{ id: 'e1', tool_type: 'lib_mood_activity_plan', completed_at: null, follow_up_at: null, entry_data: { title: 'x', answers: {}, state: { picks: {}, own: {} } } }];
    render(<RealExerciseView id="mood-activity-plan" title="x" />);
    fireEvent.click(await button('I have done it already'));
    h.fail = true;
    fireEvent.click(await button('See what you found'));
    await waitFor(() => expect(notifySaveFailed).toHaveBeenCalled());
    expect(screen.getByRole('button', { name: 'See what you found' })).toBeInTheDocument();
  });

  it('says when a read failed instead of starting an empty exercise', async () => {
    h.fail = true;
    render(<RealExerciseView id="mood-activity-plan" title="x" />);
    await button(/try again/i);
    expect(screen.queryByRole('button', { name: 'Begin' })).toBeNull();
  });

  it('offers the plan whose time has come', async () => {
    h.rows = [{ tool_type: 'lib_mood_activity_plan', entry_data: { title: 'A week of small things', answers: {}, state: {} } }];
    const onOpen = vi.fn();
    const { container } = render(<FollowUpCard onOpen={onOpen} />);
    const tell = await button('Tell us');
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(tell);
    expect(onOpen).toHaveBeenCalledWith('mood-activity-plan');
  });
});

describe('exercises for people who may be unsafe at home', () => {
  it('never saves or asks later, and always shows a way to leave', async () => {
    const { container } = render(<RealExerciseView id="unsafe-one-person" title="One person who knows" />);
    fireEvent.click(await button('Begin'));
    const onward = () => screen.queryByRole('button', { name: /^(Next|See what you found)$/ });
    for (let i = 0; i < 8 && onward(); i++) {
      expect(screen.getByRole('button', { name: 'Leave quickly' })).toBeInTheDocument();
      screen.queryAllByRole('textbox').forEach((box) => fireEvent.change(box, { target: { value: 'M. from work' } }));
      screen.queryAllByRole('group').forEach((g) => { const chip = g.querySelector('button[aria-pressed="false"]'); if (chip) fireEvent.click(chip); });
      expect(await axe(container)).toHaveNoViolations();
      fireEvent.click(onward()!);
    }
    await screen.findAllByText('M. from work');
    expect(h.saved).toEqual([]);
    expect(screen.getByRole('button', { name: 'Leave quickly' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('has no plan or reminder in any of them', () => {
    const quiet = Object.values(REAL_EXERCISES).filter((e) => keepsNothing(e.id));
    expect(quiet).toHaveLength(3);
    quiet.forEach((e) => { expect(e.go).toBeUndefined(); expect(e.after).toBeUndefined(); });
  });
});

describe('sleep diary', () => {
  const day = (back: number) => { const d = new Date(); d.setDate(d.getDate() - back); return localDay(d); };
  const nights = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `n${i}`, tool_type: 'sleep_diary', entry_data: { state: { night: { morning: day(i), off: '23:00', up: i > 2 ? '07:00' : '10:00', fall: 1, awake: 1, factors: [], rested: 1 } } } }));

  it('says how many nights are left, and what stands out after seven', async () => {
    h.rows = nights(3);
    const first = render(<SleepDiaryView title="Sleep diary" />);
    await screen.findByText(/before we look for a pattern: 4/);
    expect(await axe(first.container)).toHaveNoViolations();
    first.unmount();
    h.rows = nights(7);
    const { container } = render(<SleepDiaryView title="Sleep diary" />);
    await screen.findByText(/You got up at very different times/);
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(await button('Start this week'));
    await waitFor(() => expect(h.saved[0]).toMatchObject({ tool_type: 'sleep_change', follow_up_at: expect.any(String) }));
  });

  it('asks a page at a time without violations', async () => {
    const { container } = render(<SleepDiaryView title="Sleep diary" />);
    fireEvent.click(await button('Write down last night'));
    const next = await button('Next');
    expect(next).toBeDisabled();
    fireEvent.change(screen.getByLabelText('When did you turn the light off?'), { target: { value: '23:15' } });
    fireEvent.click(await button('15 to 30 minutes'));
    expect(next).toBeEnabled();
    expect(await axe(container)).toHaveNoViolations();
  });
});
