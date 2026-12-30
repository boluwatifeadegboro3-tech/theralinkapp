import { beforeEach, describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen, waitFor, fireEvent } from '@/test/test-utils';

const go = vi.hoisted(() => vi.fn());
const place = vi.hoisted(() => ({ pathname: '/therapist', search: '' }));
const auth = vi.hoisted(() => ({ user: { id: 't-1' }, userRole: 'therapist', profile: { public_display_name: 'Dr Ada Mensah', therapist_welcome_seen_at: null as string | null } }));
vi.mock('react-router-dom', async (orig) => ({ ...(await orig<typeof import('react-router-dom')>()), useNavigate: () => go, useLocation: () => place }));
vi.mock('@/lib/auth', () => ({ useAuth: () => auth }));
const db = vi.hoisted(() => ({ reviewed: '' as string, claimed: [{ id: 't-1' }] as unknown[], updates: 0 }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: (table: string) => {
      const q: Record<string, unknown> = {
        then: (ok: (v: unknown) => unknown) => Promise.resolve({ data: db.claimed, error: null }).then(ok),
        maybeSingle: () => Promise.resolve({ data: { reviewed_at: db.reviewed }, error: null }),
        update: () => { db.updates += 1; return q; },
      };
      for (const k of ['select', 'eq', 'is', 'order', 'limit']) q[k] = () => q;
      void table;
      return q;
    },
  },
}));

import TherapistWelcome from '../TherapistWelcome';
import { useWelcomeOnce } from '@/hooks/useWelcomeOnce';

function Probe() { return <p>{useWelcomeOnce() ? 'deciding' : 'open'}</p>; }
const daysAgo = (n: number) => new Date(Date.now() - n * 86400000).toISOString();

describe('the first screen after approval', () => {
  beforeEach(() => { go.mockClear(); place.search = ''; db.claimed = [{ id: 't-1' }]; db.updates = 0; auth.profile.therapist_welcome_seen_at = null; });

  it('names the therapist and leads to their hours', async () => {
    const { container } = render(<TherapistWelcome />);
    expect(screen.getByRole('heading', { level: 1, name: "You're approved, Dr Ada Mensah." })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Set my hours' }));
    expect(go).toHaveBeenCalledWith('/therapist?view=profile&section=availability', expect.anything());
  });

  it('opens once for someone just approved', async () => {
    db.reviewed = daysAgo(1);
    render(<Probe />);
    await waitFor(() => expect(go).toHaveBeenCalledWith('/therapist/welcome', { replace: true }));
  });

  it.each([
    ['approved long ago', () => { db.reviewed = daysAgo(200); }],
    ['already claimed on another device', () => { db.reviewed = daysAgo(1); db.claimed = []; }],
    ['following a link', () => { db.reviewed = daysAgo(1); place.search = '?view=clients'; }],
    ['seen before', () => { db.reviewed = daysAgo(1); auth.profile.therapist_welcome_seen_at = daysAgo(1); }],
  ])('does not open when %s', async (_why, set) => {
    set();
    render(<Probe />);
    expect(await screen.findByText('open')).toBeInTheDocument();
    expect(go).not.toHaveBeenCalled();
  });
});
