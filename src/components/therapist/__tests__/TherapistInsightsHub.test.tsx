import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { axe } from 'jest-axe';
import { TherapistInsightsHub } from '../TherapistInsightsHub';

describe('TherapistInsightsHub', () => {
  it('shows both sections as tabs, keeps panels mounted, and has no a11y violations', async () => {
    const { container } = render(<TherapistInsightsHub patterns={<p>Pattern panel</p>} numbers={<p>Numbers panel</p>} />);
    expect(screen.getByText('Pattern panel')).toBeVisible();
    expect(screen.getByText('Numbers panel', { selector: 'p' })).not.toBeVisible();
    fireEvent.mouseDown(screen.getByRole('tab', { name: 'Practice numbers' }));
    fireEvent.click(screen.getByRole('tab', { name: 'Practice numbers' }));
    expect(screen.getByText('Pattern panel')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('opens on the numbers tab when asked', () => {
    render(<TherapistInsightsHub initialTab="numbers" patterns={<p>Pattern panel</p>} numbers={<p>Numbers panel</p>} />);
    expect(screen.getByRole('tab', { name: 'Practice numbers' })).toHaveAttribute('aria-selected', 'true');
  });
});
