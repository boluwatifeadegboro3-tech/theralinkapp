import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen } from '@/test/test-utils';
import { FirstDaySteps } from '../FirstDaySteps';

const areas: [string, string][] = [['mind_wont_switch_off', "My mind won't switch off"]];

describe('FirstDaySteps', () => {
  it('starts with one thing to do, and a read chosen from what they said', async () => {
    const { container } = render(<FirstDaySteps checkedIn={false} areas={areas} onFirstStep={vi.fn()} firstStepTitle="Name the worry" />);
    expect(screen.getByRole('link', { name: 'Start' })).toHaveAttribute('href', '/check-in');
    expect(screen.queryByRole('button', { name: 'Start' })).toBeNull();
    await vi.waitFor(() => expect(screen.getByRole('link', { name: /Understand what's going on/ }).getAttribute('href')).toMatch(/^\/library\/.+/), { timeout: 15000 });
    expect(await axe(container)).toHaveNoViolations();
  }, 30000);

  it('moves on to their first step after the check-in', () => {
    const onFirstStep = vi.fn();
    render(<FirstDaySteps checkedIn areas={areas} onFirstStep={onFirstStep} firstStepTitle="Name the worry" />);
    expect(screen.getByText('Name the worry')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    expect(onFirstStep).toHaveBeenCalled();
  });

  it('says so while the first step is still being made', () => {
    render(<FirstDaySteps checkedIn areas={areas} />);
    expect(screen.getByRole('button', { name: 'Getting your step ready' })).toBeDisabled();
  });
});
