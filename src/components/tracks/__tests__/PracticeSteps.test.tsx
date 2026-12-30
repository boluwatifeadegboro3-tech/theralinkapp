import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { axe } from 'jest-axe';
import { PracticeSteps } from '../PracticeSteps';

describe('PracticeSteps', () => {
  it('ticks steps off and reports completion', async () => {
    localStorage.clear();
    const { container } = render(<PracticeSteps steps={['Breathe in', 'Breathe out']} storageKey="t1" />);
    const boxes = screen.getAllByRole('checkbox');
    fireEvent.click(boxes[0]);
    expect(boxes[0]).toHaveAttribute("aria-checked", "true");
    expect(screen.queryByRole("status")).toBeNull();
    fireEvent.click(boxes[1]);
    expect(screen.getByRole('status').textContent).toMatch(/Practice complete/);
    expect(await axe(container)).toHaveNoViolations();
  });
});
