import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axe } from 'jest-axe';
import { describe, expect, it } from 'vitest';
import { CircleLinks } from '../CircleLinks';

describe('CircleLinks', () => {
  const items = [
    { to: '/toolkit?tool=worry-time', label: 'Worry time', sub: 'Exercise', image: '/a.webp' },
    { to: '/library/sleep', label: 'Sleep that comes easier', sub: '4 min', image: '/b.webp' },
  ];

  it('shows each item as a named link', () => {
    render(<MemoryRouter><CircleLinks items={items} label="Try this now" /></MemoryRouter>);
    expect(screen.getByRole('list', { name: 'Try this now' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Worry time/ })).toHaveAttribute('href', '/toolkit?tool=worry-time');
    expect(screen.getAllByRole('link')).toHaveLength(2);
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<MemoryRouter><CircleLinks items={items} label="Related reads" size="sm" /></MemoryRouter>);
    expect(await axe(container)).toHaveNoViolations();
  });
});
