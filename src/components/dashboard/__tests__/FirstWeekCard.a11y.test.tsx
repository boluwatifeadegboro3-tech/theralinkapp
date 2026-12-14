import { describe, it, expect, vi, beforeEach } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen, fireEvent } from '@/test/test-utils';

const sprint = { sprintStarted: true, sprintCompleted: false, currentDay: 2, completedDayNumbers: new Set([1]), isLoading: false };
let createdAt = new Date().toISOString();

vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'u1', created_at: createdAt } }) }));
vi.mock('@/hooks/useStabilitySprint', async (original) => ({ ...(await original<typeof import('@/hooks/useStabilitySprint')>()), useStabilitySprint: () => sprint }));

import { FirstWeekCard } from '../FirstWeekCard';

describe('FirstWeekCard', () => {
  beforeEach(() => { localStorage.clear(); createdAt = new Date().toISOString(); });

  it('invites a new user to continue their first week, with no axe violations', async () => {
    const { container } = render(<FirstWeekCard />);
    const link = screen.getByRole('link', { name: /your first week/i });
    expect(link).toHaveAttribute('href', '/sprint');
    // Names today's step, so the card gives a reason to open it.
    expect(link).toHaveTextContent(/day 2 of 7 · \S+/i);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('hides for good once closed', () => {
    const { rerender } = render(<FirstWeekCard />);
    fireEvent.click(screen.getByRole('button', { name: /hide your first week/i }));
    expect(screen.queryByRole('link', { name: /your first week/i })).toBeNull();
    rerender(<FirstWeekCard />);
    expect(screen.queryByRole('link', { name: /your first week/i })).toBeNull();
  });

  it('does not show for older accounts', () => {
    createdAt = new Date(Date.now() - 30 * 86_400_000).toISOString();
    render(<FirstWeekCard />);
    expect(screen.queryByRole('link')).toBeNull();
  });
});
