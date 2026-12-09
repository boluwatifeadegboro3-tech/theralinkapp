import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen } from '@/test/test-utils';
import '@/i18n';

const complete = vi.hoisted(() => vi.fn());
const step = (id: string, slot: string, title: string, status = 'pending') => ({ id, slot, title, body: '', reason: 'Calms a busy mind', route: '/moments/spiralling', status, duration_min: 3, focus_date: '2026-12-09', action_id: null, category: null });
vi.mock('@/hooks/useFocusActionPlan', () => ({ useFocusActionPlan: () => ({
  loading: false, complete, reload: vi.fn(),
  data: [step('a', 'right_now', 'Slow breathing', 'completed'), step('b', 'this_afternoon', 'Write the loop down'), step('c', 'tonight', 'Close the day')],
}) }));
vi.mock('@/hooks/useFocusAreas', () => ({ useFocusAreas: () => ({ ids: [], customEntries: ['Work stress'] }) }));
vi.mock('@/lib/timeOfDayFit', () => ({ orderForNow: (d: unknown) => d }));
import FocusSteps from '../FocusSteps';

describe("Today's steps", () => {
  it('groups steps by time of day with photo cards and ticks, with no a11y violations', async () => {
    const { container } = render(<FocusSteps />, { initialEntries: ['/focus/steps'] });
    expect(screen.getByRole('heading', { level: 2, name: 'Right now' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'This afternoon' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Tonight' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: '1 of 3 done' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Mark Write the loop down done' }));
    expect(complete).toHaveBeenCalledWith('b');
    expect(await axe(container)).toHaveNoViolations();
  });
});
