import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axe } from 'jest-axe';
import OrganisationsLanding from '../OrganisationsLanding';

describe('OrganisationsLanding', () => {
  it('shows the sections with clear actions and has no axe violations', async () => {
    const { container } = render(
      <MemoryRouter>
        <OrganisationsLanding />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /set up your organi[sz]ation/i }).length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: /invite code/i })).toBeInTheDocument();
    expect(screen.getByText(/Never what anyone wrote, or how they feel/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'From £99 a month' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
