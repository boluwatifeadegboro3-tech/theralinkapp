import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axe } from 'jest-axe';
import AppGuide from '../AppGuide';

describe('AppGuide', () => {
  it('shows four things first and folds the rest, with no breathing and no violations', async () => {
    const { container } = render(<MemoryRouter><AppGuide /></MemoryRouter>);
    expect(screen.getByRole('link', { name: 'Anxious' })).toHaveAttribute('href', '/moments/anxious');
    expect(screen.getByRole('link', { name: /Today's focus/ })).toHaveAttribute('href', '/focus/steps');
    expect(screen.getByRole('link', { name: /Check-in/ })).toBeVisible();
    expect(screen.getByText('Toolkit')).not.toBeVisible();
    expect(screen.getByRole('link', { name: /In danger right now/ })).toHaveAttribute('href', '/get-help');
    expect(container.textContent).not.toMatch(/breath/i);
    expect(await axe(container)).toHaveNoViolations();
  });
});
