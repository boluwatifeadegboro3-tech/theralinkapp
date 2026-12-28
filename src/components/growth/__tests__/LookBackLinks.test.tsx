import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axe } from 'jest-axe';
import { LookBackLinks } from '../LookBackLinks';

describe('LookBackLinks', () => {
  it('links every past screen from Progress and opens the month review', async () => {
    const onMonth = vi.fn();
    const { container } = render(<MemoryRouter><LookBackLinks onMonthInReview={onMonth} /></MemoryRouter>);
    expect(screen.getByRole('link', { name: /everything you wrote/i })).toHaveAttribute('href', '/history');
    expect(screen.getByRole('link', { name: /saved practices/i })).toHaveAttribute('href', '/history?tab=saved');
    expect(screen.getByRole('link', { name: /what thera remembers/i })).toHaveAttribute('href', '/memory');
    fireEvent.click(screen.getByRole('button', { name: /month in review/i }));
    expect(onMonth).toHaveBeenCalled();
    expect(await axe(container)).toHaveNoViolations();
  });
});
