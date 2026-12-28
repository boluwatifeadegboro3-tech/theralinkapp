import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen } from '@/test/test-utils';
import '@/i18n';
import type { useSavedWork } from '@/hooks/useSavedWork';
import { UnfinishedLine, UnfinishedWork } from '../UnfinishedWork';

const spies = { markDone: vi.fn(), remove: vi.fn(), refresh: vi.fn() };
const item = (id: string, label: string, createdAt: string) => ({ id, kind: 'tool', label, preview: '', source: 'Toolkit', route: `/toolkit?tool=${id}`, createdAt });
const newer = item('a', 'Worry tree', '2026-12-20T10:00:00Z');
const older = item('b', 'Thought record', '2026-12-10T10:00:00Z');
const work = (over = {}) => ({ items: [older, newer], loading: false, loadFailed: false, ...spies, ...over }) as unknown as ReturnType<typeof useSavedWork>;

describe('Unfinished work in History', () => {
  beforeEach(() => vi.clearAllMocks());

  it('lists the newest first, each with Continue, with no a11y violations', async () => {
    const { container } = render(<main><UnfinishedWork work={work()} /></main>);
    const rows = screen.getAllByRole('button', { name: /continue/i });
    expect(rows.map((r) => r.textContent)).toEqual([expect.stringContaining('Worry tree'), expect.stringContaining('Thought record')]);
    expect(await axe(container)).toHaveNoViolations();
  });

  it.each(['Mark finished', 'Remove'])('allows %s from an open menu', async (action) => {
    render(<UnfinishedWork work={work({ items: [newer] })} />);
    fireEvent.pointerDown(screen.getByRole('button', { name: /remove.*worry tree/i }), { button: 0, ctrlKey: false });
    expect(await axe(await screen.findByRole('menu'))).toHaveNoViolations();
    fireEvent.click(screen.getByRole('menuitem', { name: action }));
    expect(action === 'Remove' ? spies.remove : spies.markDone).toHaveBeenCalledWith(newer);
    expect(action === 'Remove' ? spies.markDone : spies.remove).not.toHaveBeenCalled();
  });

  it('says there is nothing only when that is true, never when the list could not load', async () => {
    const { container, unmount } = render(<UnfinishedWork work={work({ items: [] })} />);
    expect(screen.getByText(/nothing in progress/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Browse the Toolkit' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    unmount();
    render(<UnfinishedWork work={work({ items: [], loadFailed: true })} />);
    expect(screen.queryByText(/nothing in progress/i)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /try again/i }));
    expect(spies.refresh).toHaveBeenCalled();
  });

  it('is one line on All, for the latest item, and hidden when nothing waits', async () => {
    const open = vi.fn();
    const { container, unmount } = render(<UnfinishedLine work={work()} onOpen={open} />);
    fireEvent.click(screen.getByRole('button', { name: /pick up where you left off.*worry tree/i }));
    expect(open).toHaveBeenCalled();
    expect(await axe(container)).toHaveNoViolations();
    unmount();
    expect(render(<UnfinishedLine work={work({ items: [] })} onOpen={open} />).container).toBeEmptyDOMElement();
  });
});
