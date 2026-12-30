import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen } from '@/test/test-utils';
import MomentsAll from '@/pages/MomentsAll';
import { MOMENT_GROUPS } from '@/config/momentGroups';
import { isValidAppRoute } from '@/lib/appRoutes';

vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'user-1' }, loading: false }) }));
vi.mock('@/components/layout/DesktopShell', () => ({ DesktopShell: ({ children }: { children: React.ReactNode }) => <div>{children}</div> }));
vi.mock('@/components/MobileBottomNav', () => ({ MobileBottomNav: () => null }));
vi.mock('@/hooks/useAdaptiveOrder', () => ({ useAdaptiveOrder: () => ({ recordUse: vi.fn(), sortByUse: <T,>(x: T[]) => x }) }));
vi.mock('@/lib/milestones', () => ({ fireMilestone: vi.fn() }));

describe('Moments page', () => {
  it('has no axe violations and keeps groups folded except the first, opening with a tap', async () => {
    const { container } = render(<MomentsAll />);
    const own = screen.getByRole('link', { name: /make your own moment/i });
    expect(own).toHaveAttribute('href', '/moments/custom');
    // The list comes first: nobody scrolls past a form to reach help.
    expect(screen.getByRole('button', { name: "I can't sleep" }).compareDocumentPosition(own) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByRole('link', { name: /write it out/i })).toHaveAttribute('href', '/journal/new');
    expect(screen.getByRole('link', { name: /my heart is racing/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /i feel ashamed/i })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'I feel heavy' }));
    expect(screen.getByRole('button', { name: 'I feel heavy' })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: /i feel ashamed/i })).toBeInTheDocument();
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
