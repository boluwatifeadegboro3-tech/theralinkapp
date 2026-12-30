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
    fireEvent.click(await screen.findByRole('button', { name: 'See my score' }));
    await waitFor(() => expect(saved.rows).toHaveLength(1));
    expect(saved.rows[0].wellbeing_inputs).toMatchObject({ emotional: 3, stress: 7, sleep: 5, functioning: 8, coping: 8 });
  }, 15000);
});

describe('Weekly check-up result', () => {
  it('shows the score, the change and the hardest area without axe violations', async () => {
    const { container } = render(<MemoryRouter><CheckUpResultView result={{ score: 52, previous: 46, hardest: 'sleep' }} /></MemoryRouter>);
    expect(screen.getByText('52')).toBeInTheDocument();
    expect(screen.getByText(/up 6/i)).toBeInTheDocument();
    expect(screen.getByText(/sleep/i, { selector: 'p' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
  it('explains when no score could be given', async () => {
    const { container } = render(<MemoryRouter><CheckUpResultView result={{ score: null, previous: null, hardest: null }} /></MemoryRouter>);
    expect(screen.getByText(/never counted as zero/i)).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
