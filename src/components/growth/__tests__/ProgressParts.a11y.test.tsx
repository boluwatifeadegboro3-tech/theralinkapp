import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { axe } from 'jest-axe';
import '@/i18n';
import { daysOfMonth, type MonthEntry } from '@/lib/progressMonth';

const s = vi.hoisted(() => ({ months: {} as Record<string, unknown>, mood: {} as Record<string, unknown>, links: { data: [] as unknown[], error: null as unknown }, sent: [] as Record<string, unknown>[], sendError: null as unknown }));
vi.mock('@/hooks/useProgressMonth', () => ({ useProgressMonth: (m: string) => s.months[m] }));
vi.mock('@/hooks/useMoodOverTime', () => ({ useMoodOverTime: () => s.mood }));
vi.mock('@/hooks/useProgressStory', () => ({ useProgressStory: () => ({ data: { summary: 'A month.', wellbeingScore: 60 } }) }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'me' } }) }));
vi.mock('@/integrations/supabase/client', () => {
  const read = (table: string) => {
    const q: Record<string, unknown> = {
      insert: async (row: Record<string, unknown>) => { if (!s.sendError) s.sent.push(row); return { error: s.sendError }; },
      then: (ok: (v: unknown) => unknown) => Promise.resolve(table === 'therapist_clients' ? s.links : { data: [], error: null }).then(ok),
    };
    for (const m of ['select', 'eq', 'gte', 'order', 'limit']) q[m] = () => q;
    return q;
  };
  return { supabase: { from: read, rpc: () => ({ maybeSingle: async () => ({ data: { display_name: 'Dr Ama Owusu' } }) }) } };
});
import { SharePage } from '../SharePage';
import { SleepPage } from '../SleepPage';

const entry = (day: number, mood: number, sleep: number): MonthEntry => ({ id: String(day), at: new Date(2026, 11, day, 12).toISOString(), mood, feelings: [], words: '', moment: null, sleep });
const read = (entries: MonthEntry[]) => ({ data: { days: daysOfMonth(entries, []), actions: [], firstMonth: '2026-12' }, refetch: vi.fn() });
const show = (page: React.ReactNode) => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter>{page}</MemoryRouter></QueryClientProvider>);
const sleep = <SleepPage month="2026-12" name="December" />;
const share = <SharePage month="2026-12" name="December" />;

beforeEach(() => {
  s.months = { '2026-12': read([entry(1, 3, 1), entry(2, 3, 1), entry(3, 3, 2), entry(4, 8, 5), entry(5, 8, 5), entry(6, 8, 5), entry(7, 8, 4)]), '2026-11': read([]) };
  s.mood = { data: { sleep: { goodSleepMood: 8, lowSleepMood: 3, lowCount: 3, goodCount: 4 }, bounce: null } };
  s.links = { data: [{ id: 'link', therapist_user_id: 't' }], error: null };
  s.sent = []; s.sendError = null;
});

describe('Your sleep', () => {
  it('is only about sleep, in words, and leads to the diary', async () => {
    const { container } = show(sleep);
    expect(screen.getByText('You slept well on most nights.')).toBeInTheDocument();
    expect(screen.getByText('You feel better after a good night.')).toBeInTheDocument();
    expect(screen.getByText('Your hard days often followed a poor night.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Start' }).getAttribute('href')).toMatch(/^\/toolkit\?tool=sleep-diary&returnTo=%2Fprogress/);
    expect(await axe(container)).toHaveNoViolations();
  });
  it('says so when something could not be read', () => {
    s.mood = { isError: true, refetch: vi.fn() };
    show(sleep);
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
  });
});

describe('Share or print', () => {
  it('sends exactly the words that are shown, once', async () => {
    const { container } = show(share);
    const send = await screen.findByRole('button', { name: 'Send' });
    expect(screen.getByRole('heading', { name: 'Send to Dr Ama Owusu' })).toBeInTheDocument();
    const shown = container.querySelector('blockquote')!.textContent;
    fireEvent.click(send); fireEvent.click(send);
    expect(await screen.findByRole('button', { name: 'Sent' })).toBeDisabled();
    expect(s.sent).toEqual([{ therapist_client_id: 'link', sender_id: 'me', content: shown }]);
    expect(shown).not.toMatch(/\/\s?10/);
    expect(await axe(container)).toHaveNoViolations();
  });
  it('never says sent when it was not', async () => {
    s.sendError = { message: 'down' };
    show(share);
    fireEvent.click(await screen.findByRole('button', { name: 'Send' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Send' })).toBeEnabled());
    expect(screen.queryByRole('button', { name: 'Sent' })).not.toBeInTheDocument();
  });
  it('shows only printing without a therapist, and says so when that could not be read', async () => {
    s.links = { data: [], error: null };
    const { unmount } = show(share);
    expect(await screen.findByRole('button', { name: 'Save as PDF' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Send' })).not.toBeInTheDocument();
    unmount();
    s.links = { data: [], error: { message: 'down' } };
    show(share);
    expect(await screen.findByRole('button', { name: /try again/i })).toBeInTheDocument();
  });
});
