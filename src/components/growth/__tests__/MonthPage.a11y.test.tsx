import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axe } from 'jest-axe';
import '@/i18n';
import { daysOfMonth, type MonthAction, type MonthEntry } from '@/lib/progressMonth';

const answer = vi.hoisted(() => ({ value: {} as Record<string, unknown> }));
vi.mock('@/hooks/useProgressMonth', () => ({ useProgressMonth: () => answer.value }));
const told = vi.hoisted(() => ({ value: null as unknown }));
vi.mock('@/hooks/useDayStory', () => ({ useDayStory: () => ({ data: told.value }) }));
vi.mock('../AddToDay', () => ({ AddToDay: () => null }));
vi.mock('@/components/checkin/CheckInReminder', () => ({ CheckInReminder: () => null }));
import { DayPage, MonthPage } from '../MonthPage';

const at = (day: number) => new Date(2026, 11, day, 12).toISOString();
const entries: MonthEntry[] = [
  { id: 'a', at: at(1), mood: 8, feelings: ['Calm'], words: '', moment: null },
  { id: 'b', at: at(2), mood: 3, feelings: ['Sad'], words: 'We argued again.', moment: null, sleep: 1 },
  { id: 'c', at: at(3), mood: 3, feelings: [], words: '', moment: null },
];
const actions: MonthAction[] = [{ id: 'x', at: at(2), title: 'A short walk', source: null, helped: true }];
const now = new Date(2026, 11, 3, 18);
const page = (onDay = vi.fn()) => ({ onDay, ...render(<MemoryRouter><MonthPage month="2026-12" now={now} onMonth={vi.fn()} onDay={onDay} /></MemoryRouter>) });

describe('Progress', () => {
  beforeEach(() => { told.value = null; answer.value = { data: { days: daysOfMonth(entries, actions), actions, firstMonth: '2026-11' } }; });

  it('shows the month in words, with no score, and opens a day', async () => {
    const { container, onDay } = page();
    expect(screen.getByText('Most of your days were hard.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'You can talk to someone now' })).toHaveAttribute('href', '/get-help');
    expect(screen.getByText('A short walk')).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/\/\s?10/);
    fireEvent.click(screen.getByRole('button', { name: /(2 December|December 2)\. A hard day/ }));
    expect(onDay).toHaveBeenCalledWith('2026-12-02');
    expect(screen.getByRole('button', { name: 'Next month' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Previous month' })).toBeEnabled();
    expect(screen.getAllByRole('link').map((l) => l.getAttribute('href'))).toEqual(['/get-help', '/progress?tab=report&month=2026-12', '/progress?tab=steady&month=2026-12', '/assessment', '/progress?tab=more&month=2026-12']);
    expect(await axe(container)).toHaveNoViolations();
  });
  it('shows one day in their own words', async () => {
    const onDay = vi.fn();
    const { container } = render(<MemoryRouter><DayPage day="2026-12-02" onDay={onDay} /></MemoryRouter>);
    expect(screen.getByRole('heading', { name: 'A hard day' })).toBeInTheDocument();
    expect(screen.getByText('We argued again.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'A short walk' })).toBeInTheDocument();
    expect(screen.getByText('It helped')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'What helped' })).toBeInTheDocument();
    for (const line of ['You felt: Sad.', 'You slept badly.']) expect(screen.getByText(line)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'You can talk to someone now' })).toHaveAttribute('href', '/get-help');
    fireEvent.click(screen.getByRole('button', { name: /^Later day/ }));
    expect(onDay).toHaveBeenCalledWith('2026-12-03');
    expect(await axe(container)).toHaveNoViolations();
  });
  it('shows every question and answer, and a Moment once with what was written in it', async () => {
    const day = (h: number) => new Date(2026, 11, 2, h).toISOString();
    const both: MonthEntry[] = [
      { id: 'm', at: day(19), mood: null, feelings: [], words: 'Was I rude · Nobody else is replaying it', moment: 'Overthinking', kind: 'moment', trigger: 'Saying no at work', after: 'better', turns: [{ question: 'What keeps going round?', answer: 'Was I rude' }] },
      { id: 'c', at: day(8), mood: 8, feelings: [], words: 'I told her.', moment: null, kind: 'check_in', turns: [{ question: 'How did it go?', answer: 'I told her.' }, { question: 'What did she say?', answer: 'Monday was fine.' }] },
    ];
    const did: MonthAction[] = [{ id: 'y', at: day(19), title: 'Overthinking', source: 'moment', helped: true }];
    answer.value = { data: { days: daysOfMonth(both, did), actions: did, firstMonth: '2026-12' } };
    const { container } = render(<MemoryRouter><DayPage day="2026-12-02" onDay={vi.fn()} /></MemoryRouter>);
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual(['Check-in', 'The Overthinking Moment', 'What helped']);
    expect(screen.getByText('Monday was fine.')).toBeInTheDocument();
    expect(screen.getByText('What keeps going round?')).toBeInTheDocument();
    expect(screen.getByText('Saying no at work')).toBeInTheDocument();
    expect(screen.getByText('Afterwards you said: Better')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
  it('tells the day as a story, and opens the earlier day it came up', async () => {
    told.value = { story: 'You argued again.\n\nThen you went for a walk.', before: { at: new Date(2026, 10, 12, 18).toISOString(), quote: 'We argued about money.', line: 'You wrote about an argument then too.' } };
    const onDay = vi.fn();
    const { container } = render(<MemoryRouter><DayPage day="2026-12-02" onDay={onDay} /></MemoryRouter>);
    expect(screen.getByText('Then you went for a walk.')).toBeInTheDocument();
    expect(screen.queryByText('You felt: Sad.')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /^Open (12 November|November 12)$/ }));
    expect(onDay).toHaveBeenCalledWith('2026-11-12');
    expect(await axe(container)).toHaveNoViolations();
  });
  it('says so when it could not be read, never that there is nothing', () => {
    answer.value = { isError: true, refetch: vi.fn() };
    page();
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
    expect(screen.queryByText(/starts with one check-in/i)).not.toBeInTheDocument();
  });
});
