import { describe, it, expect, vi, beforeEach } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen, fireEvent } from '@/test/test-utils';

const sprint = { sprintStarted: true, sprintCompleted: false, currentDay: 2, completedDayNumbers: new Set([1]), isLoading: false };
let createdAt = new Date().toISOString();

vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'u1', created_at: createdAt } }) }));
vi.mock('@/hooks/useStabilitySprint', async (original) => ({ ...(await original<typeof import('@/hooks/useStabilitySprint')>()), useStabilitySprint: () => sprint }));

vi.mock('@/hooks/useFocusAreas', () => ({ useFocusAreas: () => ({ ids: ['breakup_or_divorce'], customEntries: [], loading: false }) }));

import { FirstWeekCard } from '../FirstWeekCard';

describe('FirstWeekCard', () => {
  beforeEach(() => { localStorage.clear(); createdAt = new Date().toISOString(); });

  it('invites a new user to continue their first week, with no axe violations', async () => {
    const { container } = render(<FirstWeekCard />);
    // Its own headed section, so it never reads as part of Today's focus.
    expect(screen.getByRole('heading', { level: 2, name: /your first week/i })).toBeInTheDocument();
    const link = screen.getByRole('link', { name: /day 2 of 7/i });
    expect(link).toHaveAttribute('href', '/sprint');
    // Names today's step and asks today's question about what they chose, so there is a reason to open it.
    expect(link).toHaveTextContent(/day 2 of 7 · \S+/i);
    expect(link).toHaveTextContent(/pull to contact them/i);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('hides for good once closed', () => {
    const { rerender } = render(<FirstWeekCard />);
    fireEvent.click(screen.getByRole('button', { name: /hide your first week/i }));
    expect(screen.queryByRole('link', { name: /day 2 of 7/i })).toBeNull();
    rerender(<FirstWeekCard />);
    expect(screen.queryByRole('link', { name: /day 2 of 7/i })).toBeNull();
  });

  it('does not show for older accounts', () => {
    createdAt = new Date(Date.now() - 30 * 86_400_000).toISOString();
    render(<FirstWeekCard />);
    expect(screen.queryByRole('link')).toBeNull();
  });
});
