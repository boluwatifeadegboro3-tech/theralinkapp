import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen } from '@/test/test-utils';
import '@/i18n';

vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({
  select: () => ({ eq: async () => ({ count: 7 }) }),
  update: () => ({ eq: async () => ({ error: null }) }),
}) } }));
vi.mock('@/hooks/use-toast', () => ({ useToast: () => ({ toast: vi.fn() }) }));
import { ProfileOverview } from '../ProfileOverview';

describe('Profile overview', () => {
  it('shows the photo header, numbers and two lists, with no a11y violations', async () => {
    const signOut = vi.fn();
    const { container } = render(
      <ProfileOverview userId="u1" profile={{ email: 'sam@example.com', nickname: 'Sam', created_at: '2026-09-01T00:00:00Z', custom_focus_areas: ['Work stress'] }} refreshProfile={vi.fn()} onSignOut={signOut} />,
      { initialEntries: ['/profile'] },
    );
    expect(screen.getByRole('heading', { level: 1, name: /sam/i })).toBeInTheDocument();
    expect(await screen.findAllByText('7')).not.toHaveLength(0);
    expect(screen.getByRole('link', { name: /focus areas\s*work stress/i })).toHaveAttribute('href', '/profile/focus-areas');
    expect(screen.getByRole('link', { name: /settings/i })).toHaveAttribute('href', '/settings');
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(signOut).toHaveBeenCalled();
    expect(await axe(container)).toHaveNoViolations();
  });
});
