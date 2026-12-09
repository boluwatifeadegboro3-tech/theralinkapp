import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';
import '@/i18n';

const sub = vi.hoisted(() => ({ value: { isPremium: false, tier: 'free', subscriptionEnd: null as string | null } }));
vi.mock('@/hooks/useSubscription', () => ({ useSubscription: () => ({ ...sub.value, loading: false, openCustomerPortal: vi.fn() }) }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'u1' }, profile: { referral_code: 'SAM1' } }) }));
vi.mock('@/hooks/usePageMeta', () => ({ usePageMeta: () => {} }));
import Subscription from '../Subscription';

describe('Subscription page', () => {
  it('says Theralink is free, lists what is included and offers a share link, with no a11y violations', async () => {
    const { container } = render(<Subscription />, { initialEntries: ['/subscription'] });
    expect(screen.getByRole('heading', { level: 1, name: 'Theralink is free' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: "What's included" })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Share my link' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
  it('shows an older paid plan with its manage button', async () => {
    sub.value = { isPremium: true, tier: 'premium', subscriptionEnd: '2027-01-01T00:00:00Z' };
    const { container } = render(<Subscription />, { initialEntries: ['/subscription'] });
    expect(screen.getByRole('heading', { level: 1, name: 'Your plan' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /manage/i })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
