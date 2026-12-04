import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { axe } from 'jest-axe';

const upsert = vi.fn().mockResolvedValue({ error: null });
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({ upsert }) } }));

import { WhatYourTherapistSees, saveShareHistoryChoice } from '../WhatYourTherapistSees';

describe('WhatYourTherapistSees', () => {
  it('says what is shared, offers sharing earlier entries off by default, with no a11y violations', async () => {
    const onChange = vi.fn();
    const { container } = render(<WhatYourTherapistSees shareHistory={false} onShareHistoryChange={onChange} />);
    expect(screen.getByText(/from today onwards/)).toBeInTheDocument();
    const box = screen.getByRole('checkbox', { name: /Also share what I've written before today/ });
    expect(box).toHaveAttribute('aria-checked', 'false');
    fireEvent.click(box);
    expect(onChange).toHaveBeenCalledWith(true);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows no choice when none is offered', () => {
    render(<WhatYourTherapistSees />);
    expect(screen.queryByRole('checkbox')).toBeNull();
  });

  it('saves the choice on the person\'s preferences', async () => {
    expect(await saveShareHistoryChoice('u1', true)).toBe(true);
    expect(upsert).toHaveBeenCalledWith({ user_id: 'u1', share_history_on_connect: true }, { onConflict: 'user_id' });
  });
});
