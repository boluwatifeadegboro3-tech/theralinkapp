import { expect, it, vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { axe } from 'jest-axe';
import '@/i18n';

const db = vi.hoisted(() => ({ rows: [] as { id: string; created_at: string; reflection_text: string }[], fails: false }));
const failed = vi.hoisted(() => vi.fn());
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'u1' } }) }));
vi.mock('@/lib/notifySaveFailed', () => ({ notifySaveFailed: failed }));
vi.mock('@/hooks/useUnsavedChangesGuard', () => ({ useUnsavedChangesGuard: () => ({}) }));
vi.mock('@/components/common/UnsavedChangesDialog', () => ({ UnsavedChangesDialog: () => null }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: () => {
      const q: Record<string, unknown> = { limit: () => Promise.resolve({ data: [...db.rows], error: null }) };
      for (const step of ['select', 'eq', 'order']) q[step] = () => q;
      q.insert = (row: { reflection_text: string; additional_notes: { about_day: string } }) => {
        if (db.fails) return Promise.resolve({ error: { message: 'down' } });
        expect(row.additional_notes).toEqual({ about_day: '2026-11-27' });
        db.rows.push({ id: 'n1', created_at: '2026-12-14T10:00:00Z', reflection_text: row.reflection_text });
        return Promise.resolve({ error: null });
      };
      return q;
    },
  },
}));
import { AddToDay } from '../AddToDay';

it('keeps what was typed when it could not be saved, then shows it on the day', async () => {
  const { container } = render(<QueryClientProvider client={new QueryClient()}><AddToDay day="2026-11-27" date="Friday 27 November" /></QueryClientProvider>);
  const box = screen.getByRole('textbox', { name: 'Anything to add, now it has passed?' });
  fireEvent.change(box, { target: { value: 'It was easier than I thought.' } });
  db.fails = true;
  fireEvent.click(screen.getByRole('button', { name: 'Save' }));
  await waitFor(() => expect(failed).toHaveBeenCalled());
  expect(box).toHaveValue('It was easier than I thought.');
  db.fails = false;
  fireEvent.click(await screen.findByRole('button', { name: 'Save' }));
  expect(await screen.findByText(/^Added on/)).toBeInTheDocument();
  expect(box).toHaveValue('');
  expect(await axe(container)).toHaveNoViolations();
});
