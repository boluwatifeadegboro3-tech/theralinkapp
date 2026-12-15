import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axe } from 'jest-axe';
import Invitations from '../Invitations';

const day = 86_400_000;
const iso = (ms: number) => new Date(Date.now() + ms).toISOString();
const invites = [
  { id: 'i1', token: 'tok1', therapist_user_id: 'th9', message: 'Good to meet you on Tuesday.', status: 'pending', expires_at: iso(6 * day - 1000), created_at: iso(-3 * 3_600_000), responded_at: null },
  { id: 'i2', token: 'tok2', therapist_user_id: 'th8', message: null, status: 'declined', expires_at: iso(-20 * day), created_at: iso(-34 * day), responded_at: iso(-33 * day) },
];
const profiles = [
  { id: 'th9', public_display_name: 'Dr Ada Mensah', nickname: null, public_photo_url: null, public_modality: 'CBT' },
  { id: 'th8', public_display_name: 'Sam Okafor', nickname: null, public_photo_url: null, public_modality: 'Counselling' },
];
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'u1', email: 'ada@example.com' } }) }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: (table: string) => {
      const data = table === 'client_invitations' ? invites : profiles;
      const q = { select: () => q, order: () => Promise.resolve({ data }), in: () => Promise.resolve({ data }) };
      return q;
    },
  },
}));

describe('Invitations', () => {
  it('shows waiting and earlier invitations, with no violations', async () => {
    const { container } = render(<MemoryRouter><Invitations /></MemoryRouter>);
    expect(await screen.findByRole('button', { name: 'Review invitation' })).toBeInTheDocument();
    expect(screen.getByText('Waiting for you')).toBeInTheDocument();
    expect(screen.getByText('Earlier')).toBeInTheDocument();
    expect(screen.getByText('Declined')).toBeInTheDocument();
    expect(screen.getByText(/Open for 6 more days/)).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
