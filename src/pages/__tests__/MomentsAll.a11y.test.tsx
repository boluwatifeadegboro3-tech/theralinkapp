import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen } from '@/test/test-utils';
import MomentsAll, { MOMENT_GROUPS, TWO_MINUTE_RESETS } from '@/pages/MomentsAll';
import { isValidAppRoute } from '@/lib/appRoutes';

vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'user-1' }, loading: false }) }));
vi.mock('@/components/layout/DesktopShell', () => ({ DesktopShell: ({ children }: { children: React.ReactNode }) => <div>{children}</div> }));
vi.mock('@/components/MobileBottomNav', () => ({ MobileBottomNav: () => null }));
vi.mock('@/hooks/useAdaptiveOrder', () => ({ useAdaptiveOrder: () => ({ recordUse: vi.fn(), sortByUse: <T,>(x: T[]) => x }) }));
vi.mock('@/lib/milestones', () => ({ fireMilestone: vi.fn() }));

describe('Moments page', () => {
  it('has no axe violations with the resets showing and a group expanded', async () => {
    const { container } = render(<MomentsAll />);
    expect(screen.getByRole('heading', { name: /two-minute resets/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /numb, ashamed, guilty/i }));
    expect(screen.getByRole('link', { name: /i feel ashamed/i })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('opens only real places and lists each Moment once', () => {
    const all = MOMENT_GROUPS.flatMap((g) => [...g.shown, ...g.more]);
    expect(new Set(all.map((m) => m.to)).size).toBe(all.length);
    for (const item of [...all, ...TWO_MINUTE_RESETS]) {
      expect(isValidAppRoute(item.to), item.to).toBe(true);
    }
  });
});
