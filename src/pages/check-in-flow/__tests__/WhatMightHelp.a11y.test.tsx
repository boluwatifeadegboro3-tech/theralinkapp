import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen } from '@/test/test-utils';
import type { NextStep } from '@/lib/checkin/nextSteps';
import { WhatMightHelp } from '../components/WhatMightHelp';

const step = (id: string, extra: Partial<NextStep> = {}): NextStep => ({ id, when: 'Right now', title: `Title ${id}`, detail: `Detail ${id}`, cta: 'Go', route: `/moments/${id}`, tool: 'moment', durationMin: 2, ...extra });
const steps = [step('one'), step('walk', { tool: 'real_life', route: '' }), step('three'), step('four'), step('thera', { tool: 'thera', route: '/thera' })];
const base = {
  plan: { theme: 'x', steps }, shaping: false, loadingOthers: false, doneIds: [] as string[], feedback: null as string | null, notShifting: false,
  onFeedback: vi.fn(), onPickStep: vi.fn(), onTalkToThera: vi.fn(), onDone: vi.fn(), onGetHelp: vi.fn(), onMoreSteps: vi.fn(), onOtherSteps: vi.fn(),
};

describe('What might help', () => {
  it('shows one step, two others at most and Thera once', async () => {
    const onPickStep = vi.fn();
    const { container } = render(<WhatMightHelp {...base} onPickStep={onPickStep} />);
    expect(screen.getByText('Detail one')).toBeInTheDocument();
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['Start', 'Title walk2 min', 'Title three2 min', 'Talk to Thera about this', 'Finish']);
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: /Title three/ }));
    expect(onPickStep).toHaveBeenCalledWith(steps[2]);
  });

  it('shows what a real-life step is before it can be ticked off', () => {
    const onPickStep = vi.fn();
    render(<WhatMightHelp {...base} onPickStep={onPickStep} />);
    fireEvent.click(screen.getByRole('button', { name: /Title walk/ }));
    expect(onPickStep).not.toHaveBeenCalled();
    expect(screen.getByText('Detail walk')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: 'I did it' }));
    expect(onPickStep).toHaveBeenCalledWith(steps[1]);
  });

  it('asks how a finished step felt, and offers something else when it did not help', async () => {
    const onFeedback = vi.fn(); const onOtherSteps = vi.fn();
    const props = { ...base, doneIds: ['one'], onFeedback, onOtherSteps };
    const { container, rerender } = render(<WhatMightHelp {...props} />);
    expect(screen.getByRole('heading', { name: 'How did that feel?' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Start' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'No different' }));
    expect(onFeedback).toHaveBeenCalledWith('No different');
    rerender(<WhatMightHelp {...props} feedback="No different" notShifting />);
    expect(screen.getByRole('button', { name: 'No different' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'See support options' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Show me something else' }));
    expect(onOtherSteps).toHaveBeenCalled();
  });

  it('never leaves someone without a way on', async () => {
    const { container, rerender } = render(<WhatMightHelp {...base} shaping />);
    expect(screen.getByRole('status')).toHaveTextContent(/Shaping/);
    expect(screen.getByRole('button', { name: 'Finish' })).toBeInTheDocument();
    rerender(<WhatMightHelp {...base} plan={null} />);
    expect(screen.getByRole('heading', { name: /doing okay today/ })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    rerender(<WhatMightHelp {...base} plan={{ theme: 'x', steps: [steps[4]] }} />);
    expect(screen.getByRole('heading', { name: 'Title thera' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Talk to Thera about this' })).toBeNull();
  });
});
