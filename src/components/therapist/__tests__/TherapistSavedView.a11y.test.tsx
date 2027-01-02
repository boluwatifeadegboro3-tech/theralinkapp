import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen, waitFor, within } from '@/test/test-utils';

const mockUser = vi.hoisted(() => ({ id: 'therapist-1' }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: mockUser }) }));

const matched = vi.hoisted(() => vi.fn());
const removed = vi.hoisted(() => vi.fn());
const now = new Date().toISOString();
const rows: Record<string, unknown[]> = {
  therapist_quick_notes: [
    ...[2, 3].map((n) => ({ id: `q${n}`, client_id: 'u1', note_content: `Older note ${n}`, note_type: null, created_at: '2026-01-01T10:00:00Z' })),
    { id: 'q9', client_id: 'gone', note_content: 'From before.', note_type: null, created_at: now },
    { id: 'q1', client_id: 'u1', note_content: 'Ask about sleep.', note_type: null, created_at: now }],
  therapist_session_notes: [{ id: 's1', client_id: 'u1', note_content: 'S (Subjective):\nTalked through the deadline.', content: null, key_themes: ['work stress'], action_items: ['Say no once'], next_session_focus: 'How the no went', session_type: 'follow-up', session_date: null, created_at: '2026-01-02T10:00:00Z' }],
  therapist_assignments: [{ id: 'h1', client_id: 'u1', title: 'Worry tree', instructions: 'Try it twice.', personal_note: null, status: 'assigned', created_at: now, due_date: null, resource_url: null, assignment_type: null, completed_at: null, client_notes: null }],
};
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: (table: string) => {
      const chain = {
        select: () => chain, order: () => chain,
        match: (by: unknown) => { matched(by); return chain; },
        delete: () => ({ eq: (_: string, id: string) => { removed(id); return Promise.resolve({ error: null }); } }),
        limit: () => Promise.resolve({ data: rows[table] ?? [], error: null }),
      };
      return chain;
    },
  },
}));

import { TherapistSavedView } from '../TherapistSavedView';
import type { Client } from '../types';

const clients: Client[] = [{ id: 'c1', client_user_id: 'u1', status: 'active', connected_at: null, invited_at: now, profile: { nickname: 'Jordan' } }];

describe('TherapistSavedView accessibility', () => {
  it('has no axe violations with everything grouped by person, three at a time', async () => {
    const { container } = render(<TherapistSavedView activeClients={clients} onOpenClient={() => {}} />);
    expect(await screen.findByText('Worry tree')).toBeInTheDocument();
    const jordan = screen.getByRole('region', { name: 'Jordan' });
    expect(within(jordan).getAllByRole('listitem')).toHaveLength(3);
    expect(within(jordan).getByRole('button', { name: /Worry tree Not done yet/ })).toBeInTheDocument();
    // Someone whose name is not known is never put under a client's name.
    expect(within(screen.getByRole('region', { name: 'Other clients' })).getByText('From before.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Show more: Jordan' }));
    expect(within(jordan).getAllByRole('listitem')).toHaveLength(5);
    expect(await axe(container)).toHaveNoViolations();
  });

  it("opens one person's session notes with what was agreed, and deletes one only after asking", async () => {
    render(<TherapistSavedView activeClients={clients} onOpenClient={() => {}} />, { initialEntries: ['/therapist?view=saved&kind=session&client=u1'] });
    fireEvent.click(await screen.findByRole('button', { name: /work stress/ }));
    expect(matched).toHaveBeenCalledWith({ therapist_id: 'therapist-1', client_id: 'u1' });
    expect(screen.queryByText('Worry tree')).toBeNull();
    const sheet = await screen.findByRole('dialog');
    for (const words of ['What they said', 'Talked through the deadline.', 'What you agreed', 'Say no once', /How the no went/]) expect(within(sheet).getByText(words)).toBeInTheDocument();
    expect(await axe(sheet)).toHaveNoViolations();
    fireEvent.click(within(sheet).getByRole('button', { name: 'Delete note' }));
    expect(removed).not.toHaveBeenCalled();
    const ask = await screen.findByRole('alertdialog');
    fireEvent.click(within(ask).getAllByRole('button').find((b) => /delete/i.test(b.textContent ?? ''))!);
    await waitFor(() => expect(removed).toHaveBeenCalledWith('s1'));
    await waitFor(() => expect(screen.queryByText('work stress')).toBeNull());
  });
});
