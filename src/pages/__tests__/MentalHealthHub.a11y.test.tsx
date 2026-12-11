import { describe, it, expect } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent } from '@testing-library/react';
import { render, screen } from '@/test/test-utils';
import MentalHealthHub from '../MentalHealthHub';

describe('MentalHealthHub', () => {
  it('shows the most-read guides and areas, searches, with no axe violations', async () => {
    const { container } = render(<MentalHealthHub />);
    expect(screen.getByRole('heading', { level: 1, name: /What are you going through/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Get help now/ })).toHaveAttribute('href', '/get-help');
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: /Show all \d+ areas/ }));
    fireEvent.change(screen.getByLabelText('Search the guides'), { target: { value: 'sleep' } });
    expect(screen.getByRole('heading', { name: 'Results' })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /sleep/i }).length).toBeGreaterThan(0);
    expect(await axe(container)).toHaveNoViolations();
  });
});
