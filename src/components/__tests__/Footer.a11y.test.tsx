import { expect, it } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';
import { Footer } from '../Footer';

it('keeps three short groups of links, with every other policy behind "All legal pages"', async () => {
  const { container } = render(<Footer />);
  expect(screen.getAllByRole('heading').map((h) => h.textContent)).toEqual(['For Clients', 'For Therapists', 'Legal']);
  expect(screen.getByRole('link', { name: 'All legal pages' })).toHaveAttribute('href', '/trust#trust-docs');
  expect(screen.getByRole('link', { name: 'Crisis support' })).toHaveAttribute('href', '/get-help');
  expect(await axe(container)).toHaveNoViolations();
});
