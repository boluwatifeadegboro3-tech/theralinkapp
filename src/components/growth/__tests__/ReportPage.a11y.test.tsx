import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axe } from 'jest-axe';
import '@/i18n';
import { daysOfMonth, type MonthAction, type MonthEntry } from '@/lib/progressMonth';

const months = vi.hoisted(() => ({ value: {} as Record<string, unknown> }));
vi.mock('@/hooks/useProgressMonth', () => ({ useProgressMonth: (m: string) => months.value[m] }));
vi.mock('@/hooks/useMoodOverTime', () => ({ useMoodOverTime: () => ({ data: { sleep: null, bounce: { earlierDays: 4, recentDays: 2, episodes: 4 } } }) }));
vi.mock('@/hooks/useRealLifeInsights', () => ({ useRealLifeInsights: () => ({ data: null }) }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ profile: { nickname: 'Sam' } }) }));
import { ReportPage } from '../ReportPage';

const entry = (month: number, day: number, mood: number, more: Partial<MonthEntry> = {}): MonthEntry => ({ id: `${month}-${day}`, at: new Date(2026, month - 1, day, 12).toISOString(), mood, feelings: [], words: '', moment: null, ...more });
const read = (entries: MonthEntry[], actions: MonthAction[] = []) => ({ data: { days: daysOfMonth(entries, actions), actions, firstMonth: '2026-11' }, refetch: vi.fn() });
const walk = (id: string, day: number): MonthAction => ({ id, at: new Date(2026, 11, day, 12).toISOString(), title: 'A short walk', source: null, helped: true, route: '/toolkit' });
const page = () => render(<MemoryRouter><ReportPage month="2026-12" now={new Date(2026, 11, 31, 9)} name="December" /></MemoryRouter>);

describe('Progress report', () => {
  beforeEach(() => {
    months.value = {
      '2026-12': read([
        entry(12, 2, 3, { feelings: ['Sad'], words: 'We argued again about money.', sleep: 1 }), entry(12, 4, 3, { feelings: ['Sad'], sleep: 2 }), entry(12, 6, 2, { sleep: 1 }),
        entry(12, 8, 8, { sleep: 5 }), entry(12, 9, 8, { sleep: 5 }), entry(12, 10, 8, { sleep: 4 }), entry(12, 11, 8, { sleep: 4 }),
      ], [walk('x', 4), walk('y', 8)]),
      '2026-11': read([3, 3, 3, 3, 8].map((mood, i) => entry(11, i + 1, mood))),
    };
  });
  it('tells the month in plain sentences, with no score', async () => {
    const { container } = page();
    expect(screen.getByText('Hard days came less often than the month before.')).toBeInTheDocument();
    expect(screen.getByText('Your hard days often followed a poor night.')).toBeInTheDocument();
    expect(screen.getByText('“We argued again about money.”')).toBeInTheDocument();
    expect(screen.getByText('You came back after your hard days.')).toBeInTheDocument();
    expect(screen.getByText('You get back to better days sooner than before.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Start' })).toHaveAttribute('href', '/toolkit');
    expect(container.textContent).not.toMatch(/\/\s?10|%|caused/);
    expect(await axe(container)).toHaveNoViolations();
  });
  it('stays short when little was saved', () => {
    months.value = { '2026-12': read([entry(12, 2, 3)]), '2026-11': read([]) };
    page();
    expect(screen.queryByRole('heading', { name: 'What was hard' })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'What changed' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Start' })).toHaveAttribute('href', '/check-in');
  });
  it('says so when either month could not be read', () => {
    months.value['2026-11'] = { isError: true, refetch: vi.fn() };
    page();
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'In short' })).not.toBeInTheDocument();
  });
});
