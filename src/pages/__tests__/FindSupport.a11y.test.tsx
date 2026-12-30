import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';
import '@/i18n';

vi.mock('@/integrations/supabase/client', () => ({ supabase: {
  rpc: async () => ({ data: [{ id: 't1', nickname: 'Amara Okafor', public_accepting_clients: true }], error: null }),
} }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'u1' }, profile: { country: 'GB' } }) }));
vi.mock('@/hooks/useCrisisCountry', () => ({ useCrisisCountry: () => ({ country: 'GB' }) }));
import FindSupport from '../FindSupport';

describe('Find a therapist', () => {
  it('shows the therapists before the place for a code', async () => {
    const { container } = render(<FindSupport />, { initialEntries: ['/find-support'] });
    const therapist = await screen.findByText('Amara Okafor');
    const code = screen.getByRole('textbox', { name: 'Therapist code' });
    expect(therapist.compareDocumentPosition(code) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(await axe(container)).toHaveNoViolations();
  });
});
