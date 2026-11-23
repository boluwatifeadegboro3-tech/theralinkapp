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
    expect(screen.getByRole('link', { name: /Get support now/ })).toHaveAttribute('href', '/get-help');
    expect(screen.getByRole('link', { name: 'History' })).toHaveAttribute('href', '/history');
    expect(screen.getByRole('link', { name: 'Settings' })).toHaveAttribute('href', '/settings');
    expect(screen.queryByRole('link', { name: 'Home' })).toBeNull();
    expect(await axe(baseElement)).toHaveNoViolations();
  });
});
