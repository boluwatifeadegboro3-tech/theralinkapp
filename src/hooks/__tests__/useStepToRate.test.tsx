import { beforeEach, expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const now = new Date().toISOString();
const twoDaysAgo = new Date(Date.now() - 2 * 86400000).toISOString();
const db = vi.hoisted(() => ({ update: vi.fn(), error: null as null | { message: string }, failed: vi.fn(), rows: [] as unknown[] }));
vi.mock('@/lib/auth', () => { const user = { id: 'u1' }; return { useAuth: () => ({ user }) }; });
vi.mock('@/lib/notifyChangeFailed', () => ({ notifyChangeFailed: db.failed }));
vi.mock('@/integrations/supabase/client', () => {
  const read: Record<string, unknown> = {};
  for (const m of ['select', 'eq', 'is', 'gte', 'order']) read[m] = () => read;
  read.limit = async () => ({ data: db.rows, error: null });
  return { supabase: { from: () => ({ ...read, update: (patch: unknown) => {
    db.update(patch);
    const chain = { eq: () => chain, then: (done: (v: unknown) => void) => done({ error: db.error }) };
    return chain;
  } }) } };
});
import { useStepToRate } from '../useStepToRate';

const client = new QueryClient();
const shared = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;

beforeEach(() => {
  localStorage.clear(); vi.clearAllMocks(); client.clear(); db.error = null;
  db.rows = [
    { id: 'm', action_title: 'A Moment today', action_source: 'moment', completed_at: now },
    { id: 's', action_title: 'A plan step today', action_source: 'focus_recommendation', completed_at: now },
    { id: 'o', action_title: 'A tool two days ago', action_source: 'tool', completed_at: twoDaysAgo },
  ];
});

it('asks about plan steps from today and anything from earlier days, one after the other', async () => {
  const { result } = renderHook(() => useStepToRate(), { wrapper: shared });
  await waitFor(() => expect(result.current.step?.id).toBe('s'));
  await act(() => result.current.answer('s', true));
  expect(db.update).toHaveBeenCalledWith({ found_helpful: true });
  expect(result.current.step?.id).toBe('o');
  act(() => result.current.notNow('o'));
  expect(result.current.step).toBeNull();
  expect(localStorage.getItem('theralink:step-check-dismissed')).toContain('o');
});

it('asks again when the answer could not be saved', async () => {
  db.error = { message: 'offline' };
  const { result } = renderHook(() => useStepToRate(), { wrapper: shared });
  await waitFor(() => expect(result.current.step?.id).toBe('s'));
  await act(() => result.current.answer('s', false));
  expect(db.failed).toHaveBeenCalled();
  expect(result.current.step?.id).toBe('s');
});
