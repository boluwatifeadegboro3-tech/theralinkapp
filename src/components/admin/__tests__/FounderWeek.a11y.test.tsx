import { describe, it, expect, vi, beforeEach } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen } from '@/test/test-utils';
import { FounderWeek } from '../FounderWeek';

const now = new Date().toISOString();
const data = {
  newClients: [5, 3], newTherapists: [1, 1], activePeople: [20, 25], connections: [3, 0], sessions: [4, 1],
  paid: [{ currency: 'gbp', amount: 120, count: 2 }], refunds: { count: 1, amount: 60 }, failedPayments: 1, errors24h: 0,
  events: ['one', 'two', 'three', 'four'].map((text) => ({ kind: 'payment', at: now, text })),
};
let week: unknown = data;
let weekly: { data: unknown; error: unknown } = { data: [3, 6, 9, 12, 18, 25, 20], error: null };
vi.mock('@/integrations/supabase/client', () => ({
  supabase: { rpc: (name: string) => Promise.resolve(name === 'admin_weekly_active' ? weekly : { data: week, error: null }) },
}));

describe('FounderWeek', () => {
  beforeEach(() => { week = data; weekly = { data: [3, 6, 9, 12, 18, 25, 20], error: null }; });

  it('shows this week, seven weekly bars and what just happened, with no axe violations', async () => {
    const { container } = render(<FounderWeek />);
    expect(await screen.findByText('5 fewer than last week')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem').filter((li) => li.title)).toHaveLength(7);
    expect(screen.getByText('£120')).toBeInTheDocument();
    expect(screen.queryByText('four')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'See everything' }));
    expect(screen.getByText('four')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('leaves the bars out when they cannot be read', async () => {
    weekly = { data: null, error: { message: 'no function' } };
    render(<FounderWeek />);
    expect(await screen.findByText('5 fewer than last week')).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: /each week/ })).not.toBeInTheDocument();
  });

  it('says the numbers could not load instead of crashing the console on an unexpected reply', async () => {
    week = [];
    render(<FounderWeek />);
    expect(await screen.findByText(/could not load/)).toBeInTheDocument();
  });
});
