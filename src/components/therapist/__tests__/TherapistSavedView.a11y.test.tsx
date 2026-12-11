import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';

const mockUser = vi.hoisted(() => ({ id: 'therapist-1' }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: mockUser }) }));

const now = new Date().toISOString();
const rows: Record<string, unknown[]> = {
  therapist_quick_notes: [{ id: 'q1', client_id: 'u1', note_content: 'Ask about sleep.', note_type: null, created_at: now }],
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
  it('has no axe violations with notes and a practice grouped by week', async () => {
    const { container } = render(<TherapistSavedView activeClients={clients} onOpenClient={() => {}} />);
    expect(await screen.findByText('Worry tree')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /this week/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /earlier/i })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
