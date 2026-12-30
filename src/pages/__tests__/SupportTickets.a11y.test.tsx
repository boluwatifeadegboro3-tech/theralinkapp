import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen, waitFor, within } from '@/test/test-utils';
import '@/i18n';

const db = vi.hoisted(() => ({ rows: [] as unknown[], opened: vi.fn(), wrote: vi.fn() }));
const row = { id: 't1', subject: 'Video will not start', category: 'bug', status: 'open', created_at: '2026-12-01T10:00:00Z', updated_at: '2026-12-01T10:00:00Z' };
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: (table: string) => (table === 'support_tickets' ? {
  select: () => ({ eq: () => ({ order: async () => ({ data: db.rows, error: null }), maybeSingle: async () => ({ data: row, error: null }) }) }),
  insert: (v: unknown) => { db.opened(v); return { select: () => ({ single: async () => ({ data: { id: 't1' }, error: null }) }) }; },
} : {
  select: () => ({ eq: () => ({ order: async () => ({ data: [
    { id: 'm1', sender_role: 'user', body: 'It stays black.', created_at: '2026-12-01T10:00:00Z' },
    { id: 'm2', sender_role: 'admin', body: 'Thank you, we are looking.', created_at: '2026-12-01T11:00:00Z' },
  ], error: null }) }) }),
  insert: db.wrote,
}) } }));
const user = { id: 'u1' };
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user, profile: null, loading: false }) }));
vi.mock('@/components/layout/DesktopShell', () => ({ DesktopShell: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock('@/components/MobileBottomNav', () => ({ MobileBottomNav: () => null }));
import SupportTickets from '../SupportTickets';

describe('Messages to support', () => {
  beforeEach(() => { db.rows = []; db.opened.mockClear(); db.wrote.mockReset().mockResolvedValue({ error: null }); });

  it('has one way to write, and trying again after a failure does not open a second message', async () => {
    db.wrote.mockResolvedValueOnce({ error: { message: 'offline' } });
    const { container } = render(<SupportTickets />, { initialEntries: ['/support/tickets'] });
    expect(await screen.findByText('Nothing sent yet.')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Write to us' }));
    const form = within(await screen.findByRole('dialog', { name: 'Write to us' }));
    fireEvent.change(form.getByLabelText('Subject'), { target: { value: 'Video will not start' } });
    fireEvent.change(form.getByLabelText('Describe the issue'), { target: { value: 'It stays black.' } });
    fireEvent.click(form.getByRole('button', { name: 'Send' }));
    await waitFor(() => expect(db.wrote).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(form.getByRole('button', { name: 'Send' })).toBeEnabled());
    fireEvent.click(form.getByRole('button', { name: 'Send' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Video will not start' })).toBeInTheDocument();
    expect(db.opened).toHaveBeenCalledTimes(1);
  });

  it('opens a message from the list and shows the reply', async () => {
    db.rows = [row];
    const { container } = render(<SupportTickets />, { initialEntries: ['/support/tickets'] });
    fireEvent.click(await screen.findByRole('button', { name: /Video will not start/ }));
    expect(await screen.findByText('Thank you, we are looking.')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Write a reply…' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
