import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen, fireEvent } from '@/test/test-utils';
import '@/i18n';

const rows = [
  { id: 'c1', entry_type: 'check_in', created_at: new Date().toISOString(), mood_int: 4, stress_int: 6, opening_answer: 'Work has been a lot this week', one_sentence: 'Work is heavy', feeling_tags: ['stressed'] },
  { id: 'j1', entry_type: 'journal', created_at: new Date().toISOString(), title: 'Sunday thoughts', reflection_text: 'Trying to work out why Sundays feel heavy' },
];
const auth = vi.hoisted(() => ({ user: { id: 'u1' }, loading: false }));
vi.mock('@/lib/auth', () => ({ useAuth: () => auth }));
vi.mock('@/hooks/usePageMeta', () => ({ usePageMeta: vi.fn() }));
vi.mock('@/components/MobileBottomNav', () => ({ MobileBottomNav: () => null }));
vi.mock('@/components/layout/DesktopShell', () => ({ DesktopShell: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock('@/hooks/useSavedWork', () => ({ useSavedWork: () => ({ loading: false, loadFailed: false, items: [{ id: 'w', kind: 'tool', label: 'Worry tree', preview: '', source: 'Toolkit', route: '/toolkit?tool=worry-tree', createdAt: new Date().toISOString() }] }) }));
vi.mock('@/integrations/supabase/client', () => {
  const chain: Record<string, unknown> = {};
  for (const k of ['select', 'eq', 'order']) chain[k] = () => chain;
  chain.range = async () => ({ data: rows, error: null });
  return { supabase: { from: () => chain } };
});
import History from '../History';

describe('History', () => {
  it('opens on All with two rows of tabs, with no violations', async () => {
    const { container } = render(<History />, { initialEntries: ['/history'] });
    expect(await screen.findByText(/Sunday thoughts/)).toBeInTheDocument();
    const tabs = screen.getAllByRole('tab');
    expect(tabs.map((t) => t.textContent)).toEqual(['All', 'Unfinished', 'Check-ins', 'Moments', 'Journal', 'Daily practice', 'Reflections', 'Saved']);
    expect(screen.getByRole('tab', { name: 'All' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Saved' })).toHaveAttribute('aria-selected', 'false');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('leads from one line on All to the Unfinished tab', async () => {
    render(<History />, { initialEntries: ['/history'] });
    fireEvent.click(await screen.findByRole('button', { name: /pick up where you left off/i }));
    expect(screen.getByRole('tab', { name: 'Unfinished' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('button', { name: /worry tree.*continue/i })).toBeInTheDocument();
    expect(screen.queryByText(/Sunday thoughts/)).not.toBeInTheDocument();
  });

  it('Journal shows only journal entries', async () => {
    render(<History />, { initialEntries: ['/history'] });
    await screen.findByText(/Sunday thoughts/);
    fireEvent.click(screen.getByRole('tab', { name: 'Journal' }));
    expect(screen.getByText(/Sunday thoughts/)).toBeInTheDocument();
    expect(screen.queryByText(/Work has been a lot/)).not.toBeInTheDocument();
  });
});
