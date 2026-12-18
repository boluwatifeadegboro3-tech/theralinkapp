import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';
import '@/i18n';

const items = vi.hoisted(() => ({ list: [] as unknown[] }));
vi.mock('@/hooks/useSavedWork', () => ({ useSavedWork: () => ({ loading: false, items: items.list }) }));
import { SavedWorkCard } from '../SavedWorkCard';

const draft = { id: 'draft', kind: 'journal', label: 'Paused writing', preview: 'My own words', createdAt: '2026-11-28T18:00:00Z', route: '/journal/new', source: 'journal' };

describe('Pick up where you left off on Home', () => {
  it('shows the latest unfinished item as one photo card with Continue, with no a11y violations', async () => {
    items.list = [draft, { ...draft, id: 'two', label: 'Another' }];
    const { container } = render(<main><SavedWorkCard /></main>);
    expect(screen.getByRole('heading', { name: 'Pick up where you left off' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /paused writing/i })).toHaveTextContent('Continue');
    expect(screen.getByRole('button', { name: 'See all' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
  it('stays hidden when nothing is unfinished', () => {
    items.list = [];
    const { container } = render(<SavedWorkCard />);
    expect(container).toBeEmptyDOMElement();
  });
});
