import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axe } from 'jest-axe';
import { LookBackLinks } from '../LookBackLinks';

describe('LookBackLinks', () => {
  it('links every past screen from Progress', async () => {
    const { container } = render(<MemoryRouter><LookBackLinks /></MemoryRouter>);
    expect(screen.getByRole('link', { name: /everything you wrote/i })).toHaveAttribute('href', '/history');
    expect(screen.getByRole('link', { name: /saved practices/i })).toHaveAttribute('href', '/history?tab=saved');
    expect(screen.getByRole('link', { name: /what thera remembers/i })).toHaveAttribute('href', '/memory');
    expect(await axe(container)).toHaveNoViolations();
  });
});
