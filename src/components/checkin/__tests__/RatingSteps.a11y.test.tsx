import { describe, it, expect, vi } from 'vitest';
import { render, screen, act, fireEvent } from '@testing-library/react';

import { axe } from 'jest-axe';
import { RatingSteps } from '../RatingSteps';

const items = [
  { key: 'stress', question: 'How stressed do you feel?', choices: [{ label: 'Not at all', value: 0 }, { label: 'Very', value: 7 }] },
  { key: 'energy', question: 'Your energy?', choices: [{ label: 'High', value: 5 }, { label: 'Low', value: 1 }] },
];

describe('RatingSteps', () => {
  it('shows one question at a time, moves on after a pick and has no axe violations', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const values: Record<string, number | null> = { stress: null, energy: null };
    const onDone = vi.fn();
    const { container, rerender } = render(
      <RatingSteps items={items} values={values} onChange={(k, v) => { values[k] = v; }} onDone={onDone} kicker={(i, n) => `${i + 1} of ${n}`} doneLabel="Finish" autoAdvanceMs={10} />,
    );
    expect(screen.getByRole('heading', { name: /stressed/i })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Very' }));
    expect(values.stress).toBe(7);
    await act(async () => { vi.advanceTimersByTime(50); });
    rerender(<RatingSteps items={items} values={{ ...values }} onChange={(k, v) => { values[k] = v; }} onDone={onDone} kicker={(i, n) => `${i + 1} of ${n}`} doneLabel="Finish" autoAdvanceMs={10} />);
    expect(screen.getByRole('heading', { name: /energy/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'High' }));
    expect(values.energy).toBe(5);
    rerender(<RatingSteps items={items} values={{ ...values }} onChange={() => {}} onDone={onDone} kicker={(i, n) => `${i + 1} of ${n}`} doneLabel="Finish" autoAdvanceMs={10} />);
    expect(screen.getByRole('button', { name: 'High' })).toHaveAttribute('aria-pressed', 'true');
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Finish' }));
    expect(onDone).toHaveBeenCalled();
    vi.useRealTimers();
  });
});
