import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@/test/test-utils';
import { axe } from 'jest-axe';
const mocks = vi.hoisted(() => ({ rpc: vi.fn().mockResolvedValue({ error: null }), refresh: vi.fn() }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'person' }, profile: {}, refreshProfile: mocks.refresh }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: mocks.rpc } }));
import { JoinOrganisationSection } from '../JoinOrganisationSection';

describe('joining an organisation from an existing account', () => {
  it('uses the validated invite flow and refreshes the connected account', async () => {
    const { container } = render(<JoinOrganisationSection />);
    fireEvent.change(screen.getByLabelText('Organisation invite code'), { target: { value: ' team-code ' } });
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Join organisation' }));
    await screen.findByRole('status');
    expect(mocks.rpc).toHaveBeenCalledWith('join_organization_via_invite', { p_code: 'TEAM-CODE' });
    expect(mocks.refresh).toHaveBeenCalledOnce();
    expect(await axe(container)).toHaveNoViolations();
  });
});