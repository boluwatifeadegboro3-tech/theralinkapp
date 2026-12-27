import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axe } from 'jest-axe';
import { describe, it, expect, vi } from 'vitest';

vi.mock('@/lib/auth', () => ({ useAuth: () => ({ userRole: 'user', profile: null }) }));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (_k: string, f?: string) => f ?? _k }) }));

import { ClientMenuDrawer } from '../ClientMenuDrawer';

describe('ClientMenuDrawer', () => {
  it('lists support first and secondary areas, with no a11y violations when open', async () => {
    const { baseElement } = render(
      <MemoryRouter>
        <ClientMenuDrawer open onOpenChange={() => {}} hidePrimary={['/dashboard', '/check-in', '/toolkit']} />
      </MemoryRouter>,
    );
    expect(screen.queryByRole('link', { name: /Worry Tree/ })).toBeNull();
    // History has its own line under Your progress, as the owner asked (2026-12-27).
    expect(screen.getByRole('link', { name: 'Progress' })).toHaveAttribute('href', '/progress');
    expect(screen.getByRole('link', { name: 'History' })).toHaveAttribute('href', '/history');
    expect(screen.getByRole('link', { name: 'Settings' })).toHaveAttribute('href', '/settings');
    expect(screen.queryByRole('link', { name: 'Home' })).toBeNull();
    // Circles are hidden until there are live sessions to join.
    expect(screen.queryByRole('link', { name: /Circles/ })).toBeNull();
    expect(screen.getByRole('link', { name: 'Write it out' })).toHaveAttribute('href', '/journal/new');
    expect(await axe(baseElement)).toHaveNoViolations();
  });
});
