import { describe, it, expect, vi, beforeEach } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen, waitFor } from '@/test/test-utils';

const invoke = vi.hoisted(() => vi.fn());
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke } } }));
vi.mock('@/hooks/use-toast', () => ({ useToast: () => ({ toast: vi.fn() }) }));

import { TheraPlusSettings } from '../TheraPlusSettings';

describe('TheraPlusSettings', () => {
  beforeEach(() => invoke.mockReset());

  it('no longer offers Thera Plus to people without a subscription, with no axe violations', async () => {
    invoke.mockResolvedValue({ data: { plan: 'free', periodEnd: null, cancelling: false }, error: null });
    const { container } = render(<TheraPlusSettings />);
    expect(await screen.findByText(/You have no subscription/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Get Thera Plus' })).not.toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows Thera Plus with renewal, and cancels at the end of the paid month', async () => {
    invoke.mockResolvedValueOnce({ data: { plan: 'plus', periodEnd: '2027-01-14T00:00:00Z', cancelling: false }, error: null });
    const { container } = render(<TheraPlusSettings />);
    expect(await screen.findByText(/Renews on/)).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();

    invoke.mockResolvedValueOnce({ data: { plan: 'plus', periodEnd: '2027-01-14T00:00:00Z', cancelling: true }, error: null });
    fireEvent.click(screen.getByRole('button', { name: 'Cancel Thera Plus' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Yes, cancel' }));
    await waitFor(() => expect(invoke).toHaveBeenLastCalledWith('thera-plus-manage', expect.objectContaining({ body: expect.objectContaining({ action: 'cancel' }) })));
    expect(await screen.findByText(/You keep Thera Plus until then/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Keep Thera Plus' })).toBeInTheDocument();
  });

  it('offers to try again when the plan cannot be loaded', async () => {
    invoke.mockResolvedValue({ data: null, error: new Error('x') });
    render(<TheraPlusSettings />);
    expect(await screen.findByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });
});
