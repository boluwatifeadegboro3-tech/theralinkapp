import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axe } from 'jest-axe';
import { CheckUpResultView } from '../WeeklyCheckUp';

describe('Weekly check-up result', () => {
  it('shows the score, the change and the hardest area without axe violations', async () => {
    const { container } = render(<MemoryRouter><CheckUpResultView result={{ score: 52, previous: 46, hardest: 'sleep' }} /></MemoryRouter>);
    expect(screen.getByText('52')).toBeInTheDocument();
    expect(screen.getByText(/up 6/i)).toBeInTheDocument();
    expect(screen.getByText(/sleep/i, { selector: 'p' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
  it('explains when no score could be given', async () => {
    const { container } = render(<MemoryRouter><CheckUpResultView result={{ score: null, previous: null, hardest: null }} /></MemoryRouter>);
    expect(screen.getByText(/never counted as zero/i)).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
