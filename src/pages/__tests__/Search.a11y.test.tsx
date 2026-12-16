import { describe, expect, it, vi, beforeEach } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen, waitFor } from '@/test/test-utils';

const { invoke } = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke } } }));
vi.mock('@/hooks/usePageMeta', () => ({ usePageMeta: vi.fn() }));
vi.mock('@/components/layout/DesktopShell', () => ({ DesktopShell: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock('@/components/MobileBottomNav', () => ({ MobileBottomNav: () => null }));
vi.mock('@/components/shared/CrisisSupport', () => ({ CrisisSupport: () => <p>Crisis lines</p> }));

import Search from '@/pages/Search';

describe('Smart search', () => {
  beforeEach(() => invoke.mockReset());

  it('shows the best match first, then what also fits, with no violations', async () => {
    invoke.mockResolvedValue({ data: { results: [
      { key: 'm:message-my-ex', why: 'For the urge to reply.' },
      { key: 'm:heartbreak', why: 'For the ache after it ended.' },
    ] } });
    const { container } = render(<Search />, { initialEntries: ['/?q=my%20ex%20messaged%20me'] });
    expect(await screen.findByText('For the urge to reply.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /start here/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /also fits/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /talk it through with thera/i })).toHaveAttribute('href', expect.stringContaining('/thera?from=search'));
    expect(await axe(container)).toHaveNoViolations();
  });

  it('keeps the instant keyword results when the smart match fails', async () => {
    invoke.mockResolvedValue({ data: null, error: new Error('offline') });
    render(<Search />, { initialEntries: ['/?q=boyfriend%20dumped%20me'] });
    expect(await screen.findByText('After a breakup')).toBeInTheDocument();
  });

  it('shows human help first for crisis words and never calls the AI', async () => {
    const { container } = render(<Search />, { initialEntries: ['/?q=I%20want%20to%20kill%20myself'] });
    await waitFor(() => expect(screen.getByRole('link', { name: /get help now/i })).toHaveAttribute('href', '/get-help'));
    expect(invoke).not.toHaveBeenCalled();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('offers examples before anything is typed', async () => {
    const { container } = render(<Search />);
    expect(screen.getByRole('button', { name: 'My ex messaged me' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
