import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { axe } from 'jest-axe';
import { MemoryRouter } from 'react-router-dom';

const rpc = vi.fn();
const hasEarlier = vi.fn();
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: (...a: unknown[]) => rpc(...a) } }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'u1' } }) }));
vi.mock('@/lib/earlierEntries', () => ({ hasEarlierUnsharedEntries: (...a: unknown[]) => hasEarlier(...a) }));

import { ShareEarlierEntriesCard } from '../ShareEarlierEntriesCard';

describe('ShareEarlierEntriesCard', () => {
  it('explains sharing starts at connection and shares earlier entries only after confirming', async () => {
    rpc.mockResolvedValue({ data: { check_ins: 3, practices: 1 }, error: null });
    hasEarlier.mockResolvedValue(true);
    const { baseElement } = render(<MemoryRouter><ShareEarlierEntriesCard therapistName="Dr Lee" connectedAt="2026-12-01T00:00:00Z" /></MemoryRouter>);
    expect(screen.getByText(/from the day you connected/i)).toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: 'Share my earlier entries' }));
    expect(await screen.findByRole('alertdialog')).toBeInTheDocument();
    expect(rpc).not.toHaveBeenCalled();
    expect(await axe(baseElement)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Share them' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Dr Lee can now see your earlier entries');
    expect(rpc).toHaveBeenCalledWith('share_my_earlier_entries');
  });

  it('says nothing was shared when it fails', async () => {
    rpc.mockResolvedValue({ data: null, error: { message: 'no_active_therapist' } });
    hasEarlier.mockResolvedValue(true);
    render(<MemoryRouter><ShareEarlierEntriesCard therapistName="Dr Lee" connectedAt="2026-12-01T00:00:00Z" /></MemoryRouter>);
    fireEvent.click(await screen.findByRole('button', { name: 'Share my earlier entries' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Share them' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Nothing was shared');
  });

  it('does not offer to share earlier entries to someone with nothing from before', async () => {
    hasEarlier.mockResolvedValue(false);
    const { baseElement } = render(<MemoryRouter><ShareEarlierEntriesCard therapistName="Dr Lee" connectedAt="2026-12-01T00:00:00Z" /></MemoryRouter>);
    expect(await screen.findByText(/from the day you connected/i)).toBeInTheDocument();
    await Promise.resolve();
    expect(screen.queryByRole('button', { name: 'Share my earlier entries' })).not.toBeInTheDocument();
    expect(await axe(baseElement)).toHaveNoViolations();
  });
});
