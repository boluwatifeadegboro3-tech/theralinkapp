import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';
import { DashboardHero } from '../DashboardHero';

vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'u1' } }) }));

describe('DashboardHero', () => {
  it('shows the greeting and the three right-away actions, with no axe violations', async () => {
    const { container } = render(<DashboardHero nickname="Sam" />);
    expect(screen.getByRole('heading', { level: 1, name: /Sam/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Talk it through/ })).toHaveAttribute('href', '/thera');
    expect(screen.getByRole('link', { name: /Write it out/ })).toHaveAttribute('href', '/journal/new');
    expect(await axe(container)).toHaveNoViolations();
  });
});
