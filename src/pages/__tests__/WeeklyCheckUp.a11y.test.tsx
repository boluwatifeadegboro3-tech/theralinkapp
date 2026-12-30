import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axe } from 'jest-axe';

const saved = vi.hoisted(() => ({ rows: [] as Record<string, unknown>[] }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'u1' } }) }));
vi.mock('@/integrations/supabase/client', () => {
  const earlier = { select: () => earlier, eq: () => earlier, not: () => earlier, order: () => earlier, limit: () => Promise.resolve({ data: [], error: null }) };
  return { supabase: { from: () => ({ ...earlier, insert: (row: Record<string, unknown>) => { saved.rows.push(row); return Promise.resolve({ error: null }); } }) } };
});

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import WeeklyCheckUp, { CheckUpResultView } from '../WeeklyCheckUp';

describe('Weekly check-up questions', () => {
  it('are answered in words, never numbers, and stored as the ratings the score needs', async () => {
    const { container } = render(<QueryClientProvider client={new QueryClient()}><MemoryRouter><WeeklyCheckUp /></MemoryRouter></QueryClientProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    expect(screen.queryByRole('button', { name: /\d/ })).not.toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    const answers: [RegExp, string][] = [[/how have you been feeling this week/, 'Not good'], [/How stressed/, 'Very'], [/sleep and rest/, 'Okay'], [/everyday life/, 'Mostly easy'], [/have coped/, 'Well']];
    for (const [question, word] of answers) {
      await screen.findByRole('heading', { name: question });
      fireEvent.click(screen.getByRole('button', { name: word }));
    }
    fireEvent.click(await screen.findByRole('button', { name: 'See my week' }));
    await waitFor(() => expect(saved.rows).toHaveLength(1));
    expect(saved.rows[0].wellbeing_inputs).toMatchObject({ emotional: 3, stress: 7, sleep: 5, functioning: 8, coping: 8 });
    expect(await screen.findByRole('heading', { name: 'Your week' })).toBeInTheDocument();
    expect(screen.getByText('Mostly easy')).toBeInTheDocument();
    expect(container.querySelector('main')?.textContent).not.toMatch(/\d/);
    expect(screen.getByRole('link', { name: 'Talk with Thera' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  }, 15000);
});

describe('Weekly check-up result', () => {
  const show = (previous: number | null, needsPeople = false) => render(<MemoryRouter><CheckUpResultView result={{ score: 50, previous, hardest: null }} answers={[{ label: 'Sleep', word: 'Okay' }]} needsPeople={needsPeople} /></MemoryRouter>);

  it.each([[30, 'A little lighter than last time'], [70, 'A little heavier than last time'], [46, 'About the same as last time'], [null, 'Your week']])('compares with last time (%s) in words', (previous, heading) => {
    show(previous);
    expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument();
    expect(screen.queryByText('What might help')).not.toBeInTheDocument();
  });
  it('shows the way to human help after the hardest answers', async () => {
    const { container } = show(null, true);
    expect(screen.getByRole('button', { name: /get help now/i })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
