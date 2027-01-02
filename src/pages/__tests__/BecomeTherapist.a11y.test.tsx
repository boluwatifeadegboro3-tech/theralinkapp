import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axe } from 'jest-axe';

vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: null, loading: false }) }));
vi.mock('@/hooks/useTherapistApplicationStatus', () => ({
  useTherapistApplicationStatus: () => ({ status: 'none', rejectionReason: null, loading: false, refetch: vi.fn() }),
}));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: vi.fn() } }));

import BecomeTherapist from '../BecomeTherapist';

describe('BecomeTherapist', () => {
  it('shows the application call to action, plans and steps with no axe violations', async () => {
    const { container } = render(<MemoryRouter><BecomeTherapist /></MemoryRouter>);
    expect(screen.getAllByRole('button', { name: /start your application/i }).length).toBe(2);
    expect(screen.getByText('Walk in prepared')).toBeInTheDocument();
    expect(screen.getByText('£0')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Is it really free for my clients?' }));
    expect(screen.getByRole('link', { name: /therapist pricing/ })).toHaveAttribute('href', '/#pricing');
    expect(document.querySelector('script[data-faq-ld]')?.textContent).not.toMatch(/<\/?(privacy|pricing|help)>/);
    expect(await axe(container)).toHaveNoViolations();
  });
});
