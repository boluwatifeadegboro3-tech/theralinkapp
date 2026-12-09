import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';

vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'u1', email: 'sam@example.com' } }) }));
vi.mock('@/integrations/supabase/client', () => {
  const chain = (rows: unknown) => {
    const c: any = {
      select: () => c, eq: () => c, neq: () => c, gt: () => c,
      order: () => Promise.resolve({ data: rows, error: null }),
      maybeSingle: () => Promise.resolve({ data: { public_display_name: 'Dr Ada Mensah' }, error: null }),
    };
    return c;
  };
  return {
    supabase: {
      from: (table: string) => (table === 'client_invitations' ? chain([{ token: 'tok-1', therapist_user_id: 't1' }]) : chain([])),
      channel: () => ({ on: function () { return this; }, subscribe: function () { return this; } }),
      removeChannel: vi.fn(),
    },
  };
});

import { InvitationWaitingLink } from '../InvitationWaitingLink';

describe('InvitationWaitingLink', () => {
  it('links straight to the waiting invitation, with no axe violations', async () => {
    const { container } = render(<InvitationWaitingLink />);
    const link = await screen.findByRole('link', { name: /dr ada mensah invited you to connect/i });
    expect(link).toHaveAttribute('href', '/invite/tok-1');
    expect(await axe(container)).toHaveNoViolations();
  });
});
