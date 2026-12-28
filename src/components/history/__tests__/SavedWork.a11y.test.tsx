import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen } from '@/test/test-utils';
import '@/i18n';

const items = vi.hoisted(() => ({ list: [] as unknown[], markDone: vi.fn(), remove: vi.fn(), excluded: undefined as Set<string> | undefined }));
vi.mock('@/hooks/useSavedWork', () => ({ useSavedWork: () => ({ loading: false, loadFailed: false, refresh: vi.fn(), items: items.list, markDone: items.markDone, remove: items.remove }) }));
vi.mock('@/components/history/SavedExercisesList', () => ({
  SavedExercisesList: ({ excludeIds }: { excludeIds?: Set<string> }) => { items.excluded = excludeIds; return null; },
}));
import { SavedWork } from '../SavedWork';

const base = { kind: 'tool', preview: '', source: 'Toolkit', route: '/tools?tool=worry-tree' };
const show = () => render(<main><SavedWork /></main>, { initialEntries: ['/history?tab=saved'] });

describe('Saved work under History', () => {
  beforeEach(() => vi.clearAllMocks());
  it.each(['Mark finished', 'Remove'])('allows %s from an open card menu', async (action) => {
    const item = { ...base, id: 'tool-a', label: 'Worry tree', createdAt: new Date().toISOString() };
    items.list = [item];
    show();
    fireEvent.pointerDown(screen.getByRole('button', { name: /remove.*worry tree/i }), { button: 0, ctrlKey: false });
    const menu = await screen.findByRole('menu');
    expect(await axe(menu)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('menuitem', { name: action }));
    expect(action === 'Remove' ? items.remove : items.markDone).toHaveBeenCalledWith(item);
    expect(action === 'Remove' ? items.markDone : items.remove).not.toHaveBeenCalled();
  });
  it('shows unfinished work with Continue and lists each exercise only once, with no a11y violations', async () => {
    const now = new Date().toISOString();
    items.list = [{ ...base, id: 'tool-a', label: 'Worry tree', createdAt: now }, { ...base, id: 'tool-b', label: 'Thought record', createdAt: now }];
    const { container } = show();
    expect(screen.getByRole('heading', { level: 2, name: 'Pick up where you left off' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^worry tree/i })).toHaveTextContent('Continue');
    expect(screen.getByRole('button', { name: /^thought record/i })).toBeInTheDocument();
    expect([...(items.excluded ?? [])].sort()).toEqual(['a', 'b']);
    expect(await axe(container)).toHaveNoViolations();
  });
  it('shows a calm empty state with one button to the Toolkit', async () => {
    items.list = [];
    const { container } = show();
    expect(screen.getByText('Nothing in progress. Anything you start and leave will wait here.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Browse the Toolkit' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
