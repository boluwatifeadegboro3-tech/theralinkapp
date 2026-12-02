import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { axe } from 'jest-axe';

const rpc = vi.fn();
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: (...a: unknown[]) => rpc(...a) } }));

import { ShareEarlierEntriesCard } from '../ShareEarlierEntriesCard';

describe('ShareEarlierEntriesCard', () => {
  it('explains sharing starts at connection and shares earlier entries only after confirming', async () => {
    rpc.mockResolvedValue({ data: { check_ins: 3, practices: 1 }, error: null });
    const { baseElement } = render(<ShareEarlierEntriesCard therapistName="Dr Lee" />);
    expect(screen.getByText(/from the day you connected/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Share my earlier entries' }));
    expect(await screen.findByRole('alertdialog')).toBeInTheDocument();
    expect(rpc).not.toHaveBeenCalled();
    expect(await axe(baseElement)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Share them' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Dr Lee can now see your earlier entries');
    expect(rpc).toHaveBeenCalledWith('share_my_earlier_entries');
  });

  it('says nothing was shared when it fails', async () => {
    rpc.mockResolvedValue({ data: null, error: { message: 'no_active_therapist' } });
    render(<ShareEarlierEntriesCard therapistName="Dr Lee" />);
    fireEvent.click(screen.getByRole('button', { name: 'Share my earlier entries' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Share them' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Nothing was shared');
  });
});
