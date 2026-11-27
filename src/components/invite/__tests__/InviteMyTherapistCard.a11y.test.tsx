import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen, fireEvent } from '@/test/test-utils';

vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'u1' } }) }));
vi.mock('@/integrations/supabase/client', () => {
  const rows = [{ id: 'i1', therapist_name: 'Dr Lee', therapist_email: 'lee@x.com', status: 'sent', created_at: '2026-11-27' }];
  const q: any = { select: () => q, eq: () => q, in: () => q, order: () => q, limit: () => Promise.resolve({ data: rows }) };
  return { supabase: { from: () => q } };
});

import { InviteMyTherapistCard, SHARED_WITH_INVITED_THERAPIST } from '../InviteMyTherapistCard';

describe('InviteMyTherapistCard', () => {
  it('lists what will be shared, needs agreement before sending, and has no axe violations', async () => {
    const { container } = render(<InviteMyTherapistCard />);
    await screen.findByText('Dr Lee');
    for (const item of SHARED_WITH_INVITED_THERAPIST) expect(screen.getByText(item)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Their email'), { target: { value: 'a@b.com' } });
    const send = screen.getByRole('button', { name: /send invitation/i });
    expect(send).toBeDisabled();
    fireEvent.click(screen.getByLabelText(/I agree to share/));
    expect(send).toBeEnabled();
    expect(await axe(container)).toHaveNoViolations();
  });
});
