import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, waitFor, fireEvent } from '@/test/test-utils';

const rpc = vi.hoisted(() => vi.fn());
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc } }));

import { CalendarFeedCard } from '../CalendarFeedCard';

const TOKEN = 'a'.repeat(64);

describe('CalendarFeedCard', () => {
  it('has no axe violations with the link, steps and controls showing', async () => {
    rpc.mockResolvedValue({ data: TOKEN, error: null });
    const { container, getByLabelText } = render(<CalendarFeedCard />);
    await waitFor(() => expect(getByLabelText(/private calendar link/i)).toBeInTheDocument());
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows no link until the therapist creates one, and removes it when turned off', async () => {
    rpc.mockImplementation((name: string) => {
      if (name === 'get_calendar_feed_token') return Promise.resolve({ data: null, error: null });
      if (name === 'issue_calendar_feed_token') return Promise.resolve({ data: TOKEN, error: null });
      return Promise.resolve({ data: null, error: null });
    });
    const { getByRole, queryByLabelText, findByLabelText, findByRole } = render(<CalendarFeedCard />);
    const create = await findByRole('button', { name: /create my calendar link/i });
    expect(queryByLabelText(/private calendar link/i)).toBeNull();

    fireEvent.click(create);
    const input = (await findByLabelText(/private calendar link/i)) as HTMLInputElement;
    expect(input.value.endsWith(`?token=${TOKEN}`)).toBe(true);

    fireEvent.click(getByRole('button', { name: /turn off/i }));
    await waitFor(() => expect(queryByLabelText(/private calendar link/i)).toBeNull());
    expect(rpc).toHaveBeenCalledWith('revoke_calendar_feed_token');
  });
});
