import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';
import { FounderWeek } from '../FounderWeek';

const now = new Date().toISOString();
const data = {
  newClients: [5, 3], newTherapists: [1, 1], activePeople: [20, 25], connections: [3, 0], sessions: [4, 1],
  paid: [{ currency: 'gbp', amount: 120, count: 2 }], refunds: { count: 1, amount: 60 }, failedPayments: 1, errors24h: 0,
  events: [
    { kind: 'payment', at: now, text: 'Ada B. paid GBP 60.00' },
    { kind: 'error', at: now, text: 'Error on /my-therapist' },
  ],
};
let reply: unknown = data;
vi.mock('@/integrations/supabase/client', () => ({
  supabase: { rpc: () => Promise.resolve({ data: reply, error: null }) },
}));

describe('FounderWeek', () => {
  it('shows this week vs last week, failed payments and what just happened, with no axe violations', async () => {
    const { container } = render(<FounderWeek />);
    expect(await screen.findByRole('heading', { name: 'This week' })).toBeInTheDocument();
    expect(screen.getByText('+2 vs last week')).toBeInTheDocument();
    expect(screen.getByText('-5 vs last week')).toBeInTheDocument();
    expect(screen.getByText('same as last week')).toBeInTheDocument();
    expect(screen.getByText(/1 card checkouts were started/)).toBeInTheDocument();
    expect(screen.getByText('Ada B. paid GBP 60.00')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('says the numbers could not load instead of crashing the console on an unexpected reply', async () => {
    reply = [];
    render(<FounderWeek />);
    expect(await screen.findByText(/could not load/)).toBeInTheDocument();
    reply = data;
  });
});
