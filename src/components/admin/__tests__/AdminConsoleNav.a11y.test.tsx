import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen, waitFor } from '@/test/test-utils';
import { AdminSideMenu, AdminGroupedList, NeedsYouCards, useNeedsYouCounts } from '../AdminConsoleNav';
import { renderHook } from '@testing-library/react';

const counts: Record<string, number> = { therapist_applications: 3, therapist_credentials: 1, support_tickets: 2, client_errors: 0, user_feedback: 5 };
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: (table: string) => {
      const q: any = { select: () => q, eq: () => q, gte: () => q, then: (r: any) => Promise.resolve({ count: counts[table], error: null }).then(r) };
      return q;
    },
  },
}));

const needs = { applications: 3, verification: 1, supportTickets: 2, errors: 0, feedback: 5, flags: 4 };

describe('Admin console navigation', () => {
  it('side menu groups sections, marks the open one and shows counts, with no axe violations', async () => {
    const onSelect = vi.fn();
    const { container } = render(<AdminSideMenu active="today" counts={needs} onSelect={onSelect} />);
    expect(screen.getByRole('heading', { name: 'Safety and support' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Today' })).toHaveAttribute('aria-current', 'page');
    screen.getByRole('button', { name: /Applications\s*3/ }).click();
    expect(onSelect).toHaveBeenCalledWith('applications');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('Needs you cards open their section, with no axe violations', async () => {
    const onSelect = vi.fn();
    const { container } = render(<NeedsYouCards counts={needs} onSelect={onSelect} />);
    screen.getByRole('button', { name: /Risk flags open/ }).click();
    expect(onSelect).toHaveBeenCalledWith('flags');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('phone grouped list has every section except Today, with no axe violations', async () => {
    const { container } = render(<AdminGroupedList counts={needs} onSelect={() => {}} />);
    expect(screen.queryByRole('button', { name: /^Today/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Feature switches/ })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('counts what is waiting', async () => {
    const { result } = renderHook(() => useNeedsYouCounts(4, 0));
    await waitFor(() => expect(result.current.applications).toBe(3));
    expect(result.current).toMatchObject({ verification: 1, supportTickets: 2, errors: 0, feedback: 5, flags: 4 });
  });
});
