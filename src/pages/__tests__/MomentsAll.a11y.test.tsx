import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';
import MomentsAll, { MOMENT_GROUPS } from '@/pages/MomentsAll';
import { isValidAppRoute } from '@/lib/appRoutes';

vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'user-1' }, loading: false }) }));
vi.mock('@/components/layout/DesktopShell', () => ({ DesktopShell: ({ children }: { children: React.ReactNode }) => <div>{children}</div> }));
vi.mock('@/components/MobileBottomNav', () => ({ MobileBottomNav: () => null }));
vi.mock('@/hooks/useAdaptiveOrder', () => ({ useAdaptiveOrder: () => ({ recordUse: vi.fn(), sortByUse: <T,>(x: T[]) => x }) }));
vi.mock('@/lib/milestones', () => ({ fireMilestone: vi.fn() }));

describe('Moments page', () => {
  it('has no axe violations with make-your-own and every Moment showing', async () => {
    const { container } = render(<MomentsAll />);
    expect(screen.getByRole('heading', { name: /make your own moment/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /capture a moment/i })).toBeInTheDocument();
    // Nothing is folded away: situations and less common Moments show straight away.
    expect(screen.getByRole('link', { name: /i feel ashamed/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /after a breakup/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /more/i })).not.toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('opens only real places and lists each Moment once', () => {
    const all = MOMENT_GROUPS.flatMap((g) => g.items);
    expect(new Set(all.map((m) => m.to)).size).toBe(all.length);
    for (const item of all) {
      expect(isValidAppRoute(item.to), item.to).toBe(true);
    }
  });
});
