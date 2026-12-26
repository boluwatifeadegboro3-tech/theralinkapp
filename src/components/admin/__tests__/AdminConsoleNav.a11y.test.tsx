import { describe, it, expect, vi, beforeEach } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen, waitFor } from '@/test/test-utils';
import { AdminBottomBar, AdminMore, AdminSideMenu, NeedsYouList, useNeedsYou, type NeedsYou } from '../AdminConsoleNav';
import { renderHook } from '@testing-library/react';

const counts: Record<string, number> = { therapist_applications: 3, therapist_credentials: 1, support_tickets: 2, client_errors: 0, user_feedback: 5 };
let broken = '';
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: (table: string) => {
      const reply = () => (table === broken
        ? { count: null, data: null, error: { message: 'no' } }
        : { count: counts[table], data: [{ submitted_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z' }], error: null });
      const q: any = { then: (r: any) => Promise.resolve(reply()).then(r) };
      for (const m of ['select', 'eq', 'gte', 'order', 'limit']) q[m] = () => q;
      return q;
    },
  },
}));

const threeDaysAgo = new Date(Date.now() - 3 * 86400000).toISOString();
const needs: NeedsYou = { counts: { applications: 3, verification: 0, supportTickets: 2, errors: 0, feedback: 5 }, oldest: { applications: threeDaysAgo }, loaded: true, failed: false };

describe('Admin console navigation', () => {
  beforeEach(() => { broken = ''; });

  it('side menu groups sections, marks the open one and shows counts, with no axe violations', async () => {
    const onSelect = vi.fn();
    const { container } = render(<AdminSideMenu active="today" counts={needs.counts} onSelect={onSelect} />);
    expect(screen.getByRole('heading', { name: 'Care of the app' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Today' })).toHaveAttribute('aria-current', 'page');
    screen.getByRole('button', { name: /Applications\s*3/ }).click();
    expect(onSelect).toHaveBeenCalledWith('applications');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('Today lists only what is waiting, with how long, and opens it, with no axe violations', async () => {
    const onSelect = vi.fn();
    const { container } = render(<NeedsYouList needs={needs} onSelect={onSelect} />);
    expect(screen.getByRole('status')).toHaveTextContent('Waiting for you: 5');
    expect(screen.getByText('Oldest: 3 days ago')).toBeInTheDocument();
    expect(screen.queryByText(/Licences/)).not.toBeInTheDocument();
    screen.getByRole('button', { name: /Messages to Support: 2/ }).click();
    expect(onSelect).toHaveBeenCalledWith('supportTickets');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('never says nothing needs you when something could not be checked', () => {
    render(<NeedsYouList needs={{ counts: {}, oldest: {}, loaded: true, failed: true }} onSelect={() => {}} />);
    expect(screen.queryByText(/Nothing needs you/)).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/could not be checked/);
  });

  it('More holds every other section, with no axe violations', async () => {
    const { container } = render(<AdminMore counts={needs.counts} onSelect={() => {}} />);
    expect(screen.queryByRole('button', { name: /^Today/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Turn features on or off' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('phone bar marks More for a section kept under it, with no axe violations', async () => {
    const { baseElement } = render(<AdminBottomBar active="circles" onSelect={() => {}} />);
    expect(screen.getByRole('button', { name: 'More' })).toHaveAttribute('aria-current', 'page');
    expect(await axe(baseElement.querySelector('nav')!)).toHaveNoViolations();
  });

  it('counts what is waiting, and leaves a failed count unknown', async () => {
    broken = 'therapist_credentials';
    const { result } = renderHook(() => useNeedsYou(0));
    await waitFor(() => expect(result.current.loaded).toBe(true));
    expect(result.current.counts).toEqual({ applications: 3, supportTickets: 2, errors: 0, feedback: 5 });
    expect(result.current.failed).toBe(true);
  });
});
