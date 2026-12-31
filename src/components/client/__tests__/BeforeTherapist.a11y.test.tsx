import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '@/i18n';

const db = vi.hoisted(() => ({ rows: {} as Record<string, unknown[]>, fail: '' as string, updates: [] as unknown[] }));
const user = vi.hoisted(() => ({ id: 'me', email: 'me@example.com' }));
vi.mock('@/components/layout/DesktopShell', () => ({ DesktopShell: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock('@/components/MobileBottomNav', () => ({ MobileBottomNav: () => null }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user }) }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    rpc: async () => ({ data: [{ id: 't1', display_name: 'Priya Shah', avatar_url: null }, { id: 't2', display_name: 'Dr Ama Owusu', avatar_url: null }], error: null }),
    from: (table: string) => {
      const q: Record<string, unknown> = {};
      for (const m of ['select', 'eq', 'neq', 'in', 'order', 'limit']) q[m] = () => q;
      q.update = (v: unknown) => { db.updates.push([table, v]); return q; };
      q.then = (ok: (r: unknown) => unknown) => Promise.resolve(db.fail === table ? { data: null, error: { message: 'x' } } : { data: db.rows[table] ?? [], error: null }).then(ok);
      return q;
    },
  },
}));
import { BeforeTherapist } from '../BeforeTherapist';

const later = new Date(Date.now() + 9e8).toISOString(), then = '2026-12-01T10:00:00Z';
const show = () => render(<MemoryRouter><BeforeTherapist onBack={() => {}} /></MemoryRouter>);

describe('My therapist before there is one', () => {
  beforeEach(() => { db.rows = {}; db.fail = ''; db.updates = []; });

  it('offers two ways to get one, and no empty lists', async () => {
    const { container } = show();
    expect(await screen.findByRole('heading', { name: 'Someone in your corner' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Find a therapist' })).toHaveAttribute('href', '/therapists');
    expect(screen.getByRole('link', { name: /Already seeing someone/ })).toHaveAttribute('href', '/client-sharing-agreement');
    expect(screen.queryByText('Past requests')).not.toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows who was asked, and lets them cancel', async () => {
    db.rows.client_requests = [{ id: 'r1', therapist_user_id: 't1', status: 'pending', created_at: then, responded_at: null }, { id: 'r0', therapist_user_id: 't2', status: 'declined', created_at: then, responded_at: then }];
    const { container } = show();
    expect(await screen.findByRole('heading', { name: 'Waiting for a reply' })).toBeInTheDocument();
    expect(screen.getByText('Priya Shah')).toBeInTheDocument();
    expect(screen.getByText('Past requests')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel your request to Priya Shah' }));
    await waitFor(() => expect(db.updates[0]).toEqual(['client_requests', expect.objectContaining({ status: 'cancelled' })]));
  });

  it('puts an invitation from a therapist first', async () => {
    db.rows.client_invitations = [{ id: 'i1', therapist_user_id: 't2', status: 'pending', created_at: then, expires_at: later, token: 'abc' }];
    show();
    expect(await screen.findByRole('heading', { name: 'You have an invitation' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Review' })).toHaveAttribute('href', '/invite/abc');
  });

  it('says when requests could not be read', async () => {
    db.fail = 'client_requests';
    show();
    expect(await screen.findByRole('button', { name: /try again/i })).toBeInTheDocument();
  });
});
