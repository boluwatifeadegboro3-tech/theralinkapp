import { describe, it, expect, vi, beforeEach } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen, fireEvent, waitFor } from '@/test/test-utils';

const flags = vi.hoisted(() => ({ rows: [] as { key: string; enabled: boolean }[], upsert: vi.fn() }));
const auth = vi.hoisted(() => ({ userRole: 'user' as string }));

vi.unmock('@/hooks/usePauseStatus');
vi.mock('@/lib/auth', () => ({
  useAuth: () => ({ user: { id: 'u1' }, userRole: auth.userRole, loading: false, profile: null, signOut: vi.fn() }),
}));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    channel: () => ({ on() { return this; }, subscribe() { return this; } }),
    removeChannel: vi.fn(),
    rpc: () => Promise.resolve({ data: flags.rows.filter((r) => r.enabled).map((r) => ({ ...r, rollout_percentage: 100 })), error: null }),
    from: () => ({
      select: () => ({ in: () => Promise.resolve({ data: flags.rows, error: null }) }),
      upsert: (row: { key: string; enabled: boolean }) => { flags.upsert(row); return Promise.resolve({ error: null }); },
    }),
  },
}));

import { PausedGate } from '../PausedGate';
import { ClientMenuDrawer } from '../ClientMenuDrawer';
import { PausePartsCard } from '@/components/admin/PausePartsCard';

beforeEach(() => { flags.rows = []; flags.upsert.mockClear(); auth.userRole = 'user'; });

describe('paused parts of the app', () => {
  it('keeps Peer circles closed until an admin opens them', async () => {
    render(<PausedGate area="circles"><p>Circles screen</p></PausedGate>);
    expect(await screen.findByRole('heading', { name: 'Paused for now' })).toBeInTheDocument();
  });

  it('shows the screen while nothing is paused', async () => {
    flags.rows = [{ key: 'pause_circles', enabled: false }];
    render(<PausedGate area="circles"><p>Circles screen</p></PausedGate>);
    expect(await screen.findByText('Circles screen')).toBeInTheDocument();
  });

  it('shows a client the notice instead of a paused screen', async () => {
    flags.rows = [{ key: 'pause_circles', enabled: true }];
    const { container } = render(<PausedGate area="circles"><p>Circles screen</p></PausedGate>);
    expect(await screen.findByRole('heading', { name: 'Paused for now' })).toBeInTheDocument();
    expect(screen.queryByText('Circles screen')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to Home' })).toHaveAttribute('href', '/dashboard');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('still opens a paused screen for an admin', async () => {
    flags.rows = [{ key: 'pause_circles', enabled: true }];
    auth.userRole = 'admin';
    render(<PausedGate area="circles"><p>Circles screen</p></PausedGate>);
    expect(await screen.findByText('Circles screen')).toBeInTheDocument();
  });

  it('marks a paused part in the menu with a padlock and leaves the rest alone', async () => {
    flags.rows = [{ key: 'pause_find_therapist', enabled: true }];
    render(<ClientMenuDrawer open onOpenChange={() => {}} />);
    const paused = await screen.findByRole('link', { name: /Find a therapist, paused for now/i });
    expect(paused).toHaveAttribute('data-paused', 'true');
    expect(screen.getByRole('link', { name: /My therapist/i })).not.toHaveAttribute('data-paused');
    expect(await axe(screen.getByRole('dialog'))).toHaveNoViolations();
  });

  it('lets an admin pause a part, and saves that it is paused', async () => {
    auth.userRole = 'admin';
    flags.rows = [{ key: 'pause_circles', enabled: false }];
    const { container } = render(<PausePartsCard />);
    const toggle = await screen.findByRole('switch', { name: 'Pause Peer circles' });
    expect(toggle).not.toBeChecked();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(toggle);
    await waitFor(() => expect(flags.upsert).toHaveBeenCalledWith(expect.objectContaining({ key: 'pause_circles', enabled: true })));
    await waitFor(() => expect(screen.getByRole('switch', { name: 'Pause Peer circles' })).toBeChecked());
  });

  it('shows an admin that Peer circles start paused', async () => {
    auth.userRole = 'admin';
    render(<PausePartsCard />);
    expect(await screen.findByRole('switch', { name: 'Pause Peer circles' })).toBeChecked();
    expect(screen.getByRole('switch', { name: 'Pause Library' })).not.toBeChecked();
  });
});
