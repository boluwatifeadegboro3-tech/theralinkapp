import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axe } from 'jest-axe';
import '@/i18n';
import { daysOfMonth, type MonthAction, type MonthEntry } from '@/lib/progressMonth';

const answer = vi.hoisted(() => ({ value: {} as Record<string, unknown> }));
vi.mock('@/hooks/useProgressMonth', () => ({ useProgressMonth: () => answer.value }));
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
  beforeEach(() => { answer.value = { data: { days: daysOfMonth(entries, actions), actions, firstMonth: '2026-11' } }; });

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
    expect(screen.getByText('A short walk')).toBeInTheDocument();
    expect(screen.getByText('It helped')).toBeInTheDocument();
    expect(screen.getByText('You slept badly.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'You can talk to someone now' })).toHaveAttribute('href', '/get-help');
    fireEvent.click(screen.getByRole('button', { name: 'Later day' }));
    expect(onDay).toHaveBeenCalledWith('2026-12-03');
    expect(await axe(container)).toHaveNoViolations();
  });
  it('says so when it could not be read, never that there is nothing', () => {
    answer.value = { isError: true, refetch: vi.fn() };
    page();
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
    expect(screen.queryByText(/starts with one check-in/i)).not.toBeInTheDocument();
  });
});
