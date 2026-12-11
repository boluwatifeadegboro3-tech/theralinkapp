import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen } from '@/test/test-utils';
import '@/i18n';

const items = vi.hoisted(() => ({ list: [] as unknown[], markDone: vi.fn(), remove: vi.fn() }));
vi.mock('@/hooks/useSavedWork', () => ({ useSavedWork: () => ({ loading: false, items: items.list, markDone: items.markDone, remove: items.remove }) }));
vi.mock('@/hooks/usePageMeta', () => ({ usePageMeta: () => {} }));
import Saved from '../Saved';

const base = { kind: 'tool', preview: '', source: 'Toolkit', route: '/tools?tool=worry-tree' };

describe('Saved work page', () => {
  beforeEach(() => vi.clearAllMocks());
  it.each(['Mark finished', 'Remove'])('allows %s from an open card menu', async (action) => {
    const item = { ...base, id: 'a', label: 'Worry tree', createdAt: new Date().toISOString() };
    items.list = [item];
    render(<Saved />, { initialEntries: ['/saved'] });
    fireEvent.pointerDown(screen.getByRole('button', { name: /remove.*worry tree/i }), { button: 0, ctrlKey: false });
    const menu = await screen.findByRole('menu');
    expect(await axe(menu)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('menuitem', { name: action }));
    expect(action === 'Remove' ? items.remove : items.markDone).toHaveBeenCalledWith(item);
    expect(action === 'Remove' ? items.markDone : items.remove).not.toHaveBeenCalled();
  });
  it('shows photo tiles with Continue for unfinished work, with no a11y violations', async () => {
    const now = new Date().toISOString();
    items.list = [{ ...base, id: 'a', label: 'Worry tree', createdAt: now }, { ...base, id: 'b', label: 'Thought record', createdAt: now }];
    const { container } = render(<Saved />, { initialEntries: ['/saved'] });
    expect(screen.getByRole('heading', { level: 1, name: 'Saved work' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^worry tree/i })).toHaveTextContent('Continue');
    expect(screen.getByRole('button', { name: /^thought record/i })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
  it('shows a calm empty state with one button to the Toolkit', async () => {
    items.list = [];
    const { container } = render(<Saved />, { initialEntries: ['/saved'] });
    expect(screen.getByText('Nothing in progress. Anything you start and leave will wait here.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Browse the Toolkit' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
