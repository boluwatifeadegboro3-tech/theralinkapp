import { describe, it, expect, vi, beforeEach } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';

const authValue = vi.hoisted(() => ({ user: { id: 'client-1' } }));
const rows = vi.hoisted(() => ({
  therapist_clients: { id: 'tc-1', therapist_user_id: 'th-1' } as unknown,
  therapist_client_video_sessions: [] as unknown[],
  therapist_assignments: [] as unknown[],
}));
vi.mock('@/lib/auth', () => ({ useAuth: () => authValue }));
vi.mock('@/integrations/supabase/client', () => {
  const chain = (table: keyof typeof rows) => {
    const q: Record<string, unknown> = {};
    for (const m of ['select', 'eq', 'in', 'is', 'gte', 'order', 'limit']) q[m] = () => q;
    q.maybeSingle = () => Promise.resolve({ data: rows[table], error: null });
    q.then = (resolve: (v: unknown) => void) => resolve({ data: rows[table], error: null });
    return q;
  };
  return {
    supabase: {
      from: chain,
      rpc: () => ({ maybeSingle: () => Promise.resolve({ data: { display_name: 'Dr Ada Mensah', avatar_url: null }, error: null }) }),
    },
  };
});

import { FromYourTherapistCard } from '../FromYourTherapistCard';

describe('FromYourTherapistCard', () => {
  beforeEach(() => {
    rows.therapist_clients = { id: 'tc-1', therapist_user_id: 'th-1' };
    rows.therapist_client_video_sessions = [];
    rows.therapist_assignments = [];
  });

  it('shows the therapist, next session and homework with no axe violations', async () => {
    rows.therapist_client_video_sessions = [{ scheduled_for: '2030-03-05T15:00:00Z' }];
    rows.therapist_assignments = [
      { id: 'a1', title: 'Worry tree before Thursday', assignment_type: 'journal', due_date: '2030-03-04', instructions: null, resource_url: null },
      { id: 'a2', title: 'Watch: grounding video', assignment_type: 'external_link', due_date: null, resource_url: 'https://example.org/video' },
    ];
    const { container } = render(<FromYourTherapistCard />);
    expect(await screen.findByRole('heading', { name: 'Dr Ada Mensah' })).toBeInTheDocument();
    expect(screen.getByText(/Next session/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Worry tree before Thursday/ })).toHaveAttribute('href', expect.stringContaining('/journal/new'));
    expect(screen.getByRole('link', { name: /Watch: grounding video/ })).toHaveAttribute('href', 'https://example.org/video');
    expect(screen.getByRole('link', { name: 'Message Dr Ada Mensah' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('offers to book when nothing is scheduled and nothing is set', async () => {
    const { container } = render(<FromYourTherapistCard />);
    expect(await screen.findByText('No session booked yet')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Book' })).toHaveAttribute('href', '/my-therapist');
    expect(screen.getByText(/Nothing set for this week/)).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders nothing without an active therapist connection', async () => {
    rows.therapist_clients = null;
    const { container } = render(<FromYourTherapistCard />);
    await new Promise((r) => setTimeout(r, 20));
    expect(container).toBeEmptyDOMElement();
  });
});
