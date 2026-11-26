import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@/test/test-utils';
import { axe } from 'jest-axe';
import { AddPlanToFocus } from '../AddPlanToFocus';

describe('check-in plan acceptance', () => {
  it('requires an explicit choice before adding steps', () => {
    const add = vi.fn(); const skip = vi.fn();
    render(<AddPlanToFocus busy={false} added={false} onAdd={add} onSkip={skip} />);
    expect(add).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Skip for now' }));
    expect(skip).toHaveBeenCalledOnce(); expect(add).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: /Add to Today's Focus/ }));
    expect(add).toHaveBeenCalledOnce();
  });
  it('has no accessibility violations with acceptance controls showing', async () => {
    const { container } = render(<AddPlanToFocus busy={false} added={false} onAdd={vi.fn()} onSkip={vi.fn()} />);
    expect(await axe(container)).toHaveNoViolations();
  });
  it('has no accessibility violations after accepting', async () => {
    const { container } = render(<AddPlanToFocus busy={false} added onAdd={vi.fn()} onSkip={vi.fn()} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});