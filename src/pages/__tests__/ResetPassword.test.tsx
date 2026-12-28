import { axe } from 'jest-axe';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@/test/test-utils';
import { mockSupabaseClient } from '@/test/mocks/supabase';

vi.mock('@/integrations/supabase/client', () => ({ supabase: mockSupabaseClient }));

import ResetPassword from '../ResetPassword';

describe('an old password link', () => {
  it('says so calmly, offers a new one and human help, and has no accessibility faults', async () => {
    mockSupabaseClient.auth.getSession.mockResolvedValueOnce({ data: { session: null }, error: null });
    const { container } = render(<ResetPassword />);
    expect(await screen.findByRole('heading', { name: 'This link has expired' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Get a new link' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Back' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Get help now' })).toHaveAttribute('href', '/get-help');
    expect(await axe(container)).toHaveNoViolations();
  });
});
