import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { axe } from 'jest-axe';

const upsert = vi.fn().mockResolvedValue({ error: null });
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({ upsert }), rpc: () => Promise.resolve({ data: choice.data, error: null }) } }));
const choice = vi.hoisted(() => ({ data: { decided: true, connected: false, has_saved: true } as unknown }));
const earlier = vi.hoisted(() => ({ has: true }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'u1' } }) }));
vi.mock('@/lib/earlierEntries', () => ({ hasEarlierUnsharedEntries: () => Promise.resolve(earlier.has) }));

import { WhatYourTherapistSees, saveShareHistoryChoice } from '../WhatYourTherapistSees';

describe('WhatYourTherapistSees', () => {
  it('says what is shared, offers sharing earlier entries off by default, with no a11y violations', async () => {
    const onChange = vi.fn();
    const { container } = render(<WhatYourTherapistSees shareHistory={false} onShareHistoryChange={onChange} />);
    expect(await screen.findByText(/you share in Privacy/)).toBeInTheDocument();
    const box = await screen.findByRole('checkbox', { name: /Also share my older entries/ });
    expect(box).toHaveAttribute('aria-checked', 'false');
    fireEvent.click(box);
    expect(onChange).toHaveBeenCalledWith(true);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('does not offer earlier entries to someone who has written nothing yet', async () => {
    earlier.has = false;
    render(<WhatYourTherapistSees shareHistory={false} onShareHistoryChange={vi.fn()} />);
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.queryByRole('checkbox')).toBeNull();
    earlier.has = true;
  });

  it('tells someone who has not chosen yet that nothing is shared until they are asked', async () => {
    choice.data = { decided: false, connected: false, has_saved: true };
    const { container } = render(<WhatYourTherapistSees shareHistory={false} onShareHistoryChange={vi.fn()} />);
    expect(await screen.findByText(/Nothing at first/)).toBeInTheDocument();
    expect(screen.getByText(/may get a safety alert/)).toBeInTheDocument();
    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
    choice.data = { decided: true, connected: false, has_saved: true };
  });

  it('shows no choice when none is offered', async () => {
    render(<WhatYourTherapistSees />);
    await screen.findByText(/you share in Privacy/);
    expect(screen.queryByRole('checkbox')).toBeNull();
  });

  it('saves the choice on the person\'s preferences', async () => {
    expect(await saveShareHistoryChoice('u1', true)).toBe(true);
    expect(upsert).toHaveBeenCalledWith({ user_id: 'u1', share_history_on_connect: true }, { onConflict: 'user_id' });
  });
});
