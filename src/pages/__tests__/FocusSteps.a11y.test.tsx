import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen, within } from '@/test/test-utils';
import '@/i18n';

const complete = vi.hoisted(() => vi.fn());
const step = (id: string, slot: string, title: string, status = 'pending', concern: string | null = null) => ({ id, slot, title, body: '', reason: 'Calms a busy mind', route: '/moments/spiralling', status, duration_min: 3, focus_date: '2026-12-09', action_id: null, category: null, concern });
vi.mock('@/hooks/useFocusActionPlan', () => ({ useFocusActionPlan: () => ({
  loading: false, complete, reload: vi.fn(),
  data: [step('a', 'right_now', 'Name the worry', 'completed'), step('b', 'this_afternoon', 'Write the loop down'), step('c', 'tonight', 'Close the day')],
}) }));
vi.mock('@/hooks/useFocusAreas', () => ({ useFocusAreas: () => ({ ids: [], customEntries: ['Work stress'] }) }));
vi.mock('@/lib/timeOfDayFit', () => ({ orderForNow: (d: unknown) => d, slotsForHour: () => ['right_now'] }));
import FocusSteps from '../FocusSteps';

describe("Today's steps", () => {
  it('shows one numbered list with the next step marked, with no a11y violations', async () => {
    const { container } = render(<FocusSteps />, { initialEntries: ['/focus/steps'] });
    expect(screen.getByRole('heading', { level: 2, name: 'In order' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 2, name: 'Tonight' })).not.toBeInTheDocument();
    const items = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(items.map((li) => li.textContent)).toEqual([
      expect.stringContaining('Name the worry'),
      expect.stringContaining('Write the loop down'),
      expect.stringContaining('Close the day'),
    ]);
    expect(items[0]).toHaveTextContent('Done');
    // Only the next step explains itself.
    expect(screen.getAllByText('Calms a busy mind')).toHaveLength(1);
    expect(items[1]).toHaveTextContent('Calms a busy mind');
    expect(items[1]).toHaveTextContent('Next · 3 min');
    expect(within(items[2]).getByRole('button', { name: 'Mark Close the day done' })).toHaveTextContent('3');
    expect(screen.getByRole('img', { name: '1 of 3 done' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Mark Write the loop down done' }));
    expect(complete).toHaveBeenCalledWith('b');
    expect(await axe(container)).toHaveNoViolations();
  });
});
