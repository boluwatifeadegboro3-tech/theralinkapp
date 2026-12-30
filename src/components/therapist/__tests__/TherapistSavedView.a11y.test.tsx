import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen, within } from '@/test/test-utils';

const mockUser = vi.hoisted(() => ({ id: 'therapist-1' }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: mockUser }) }));

const now = new Date().toISOString();
const rows: Record<string, unknown[]> = {
  therapist_quick_notes: [
    ...[2, 3].map((n) => ({ id: `q${n}`, client_id: 'u1', note_content: `Older note ${n}`, note_type: null, created_at: '2026-01-01T10:00:00Z' })),
    { id: 'q9', client_id: 'gone', note_content: 'From before.', note_type: null, created_at: now },
    { id: 'q1', client_id: 'u1', note_content: 'Ask about sleep.', note_type: null, created_at: now }],
  therapist_session_notes: [{ id: 's1', client_id: 'u1', note_content: 'Talked through the deadline.', content: null, session_type: null, session_date: null, created_at: '2026-01-02T10:00:00Z' }],
  therapist_assignments: [{ id: 'h1', client_id: 'u1', title: 'Worry tree', instructions: 'Try it twice.', personal_note: null, status: 'assigned', created_at: now, due_date: null, resource_url: null, assignment_type: null, completed_at: null, client_notes: null }],
};
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: (table: string) => {
      const chain = {
        select: () => chain, eq: () => chain, order: () => chain,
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
});
