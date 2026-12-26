import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen } from '@/test/test-utils';
import type { FocusRecommendation } from '@/hooks/useFocusActionPlan';
import { TodaysFocusCard, type TodaysFocusCardProps } from '../TodaysFocusCard';

const step = (id: string, over: Partial<FocusRecommendation> = {}) => ({ id, slot: 'right_now', action_id: null, title: `Step ${id}`, body: '', category: null, reason: null, route: '/journal/new', status: 'pending', focus_date: '2026-12-26', ...over }) as FocusRecommendation;
const setup = (over: Partial<TodaysFocusCardProps> = {}) => {
  const p: TodaysFocusCardProps = { steps: [step('a', { status: 'completed' }), step('b'), step('c')], loading: false, generating: false, resting: false, onOpen: vi.fn(), onDone: vi.fn(), onHelped: vi.fn(), onMore: vi.fn(), onRest: vi.fn(), ...over };
  return { p, ...render(<TodaysFocusCard {...p} />) };
};

describe('TodaysFocusCard', () => {
  it('shows only the next step, where it sits in the day, and what follows', async () => {
    const { p, container } = setup();
    expect(screen.getByRole('heading', { name: 'Step b' })).toBeInTheDocument();
    expect(screen.getByText("Today's focus · step 2 of 3")).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next: Step c' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    expect(p.onOpen).toHaveBeenCalledWith(p.steps[1]);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('asks once whether a finished step helped', () => {
    const { p } = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Mark done' }));
    fireEvent.click(screen.getByRole('button', { name: 'Yes' }));
    expect(p.onDone).toHaveBeenCalledWith(p.steps[1]);
    expect(p.onHelped).toHaveBeenCalledWith(p.steps[1], true);
    expect(screen.queryByRole('button', { name: 'Yes' })).toBeNull();
  });

  it('gives a real-life step one plain button', () => {
    const { p } = setup({ steps: [step('walk', { route: '/focus/action/walk' })] });
    expect(screen.queryByRole('button', { name: 'Start' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'I did this' }));
    expect(p.onDone).toHaveBeenCalled();
  });

  it('offers rest first when the day is done', async () => {
    const { p, container } = setup({ steps: [step('a', { status: 'completed' })] });
    fireEvent.click(screen.getByRole('button', { name: 'Rest until tomorrow' }));
    fireEvent.click(screen.getByRole('button', { name: 'More steps' }));
    expect(p.onRest).toHaveBeenCalledWith(true);
    expect(p.onMore).toHaveBeenCalledWith(false);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('puts human help first and stops counting when something heavy was shared', () => {
    setup({ safetyMode: true });
    expect(screen.getByRole('link', { name: /Get help now/ })).toHaveAttribute('href', '/get-help');
    expect(screen.queryByRole('progressbar')).toBeNull();
  });
});
