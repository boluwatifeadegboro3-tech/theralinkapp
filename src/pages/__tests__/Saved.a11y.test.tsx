import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';
import '@/i18n';

const items = vi.hoisted(() => ({ list: [] as unknown[] }));
vi.mock('@/hooks/useSavedWork', () => ({ useSavedWork: () => ({ loading: false, items: items.list, markDone: vi.fn(), remove: vi.fn() }) }));
vi.mock('@/hooks/usePageMeta', () => ({ usePageMeta: () => {} }));
import Saved from '../Saved';

const base = { kind: 'tool', preview: '', source: 'Toolkit', route: '/tools?tool=worry-tree' };

describe('Saved work page', () => {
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
