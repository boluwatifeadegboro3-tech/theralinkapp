import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen, waitFor } from '@/test/test-utils';

const auth = vi.hoisted(() => ({ user: null as { id: string } | null, loading: false }));
const insert = vi.hoisted(() => vi.fn());
vi.mock('@/lib/auth', () => ({ useAuth: () => auth }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({ insert }) } }));
vi.mock('@/lib/activationAnalytics', () => ({ fireActivation: vi.fn() }));

import TryItNow from '@/pages/TryItNow';
import { MomentReflection } from '@/components/moments/MomentReflection';
import { GUEST_MOMENT_KEY, adoptGuestMoment, keepGuestMoment } from '@/lib/guestMoment';

const did = { did: ['cool water', 'name what is around you'], wrote: [{ label: 'What is loudest?', value: 'My heart' }] };

beforeEach(() => { localStorage.clear(); auth.user = null; insert.mockReset().mockResolvedValue({ error: null }); });

describe('Try it now, no account', () => {
  it('offers six feelings, the rest behind "Something else", and human help', async () => {
    const { container } = render(<TryItNow />);
    expect(screen.getByRole('link', { name: 'Panicky' })).toHaveAttribute('href', '/moments/panicky?returnTo=%2Ftry');
    expect(screen.getByRole('link', { name: 'Get help now' })).toHaveAttribute('href', '/get-help');
    expect(screen.queryByRole('link', { name: 'I feel heavy' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Something else' }));
    expect(screen.getByRole('link', { name: 'I feel heavy' })).toHaveAttribute('href', '/try?feel=heavy');
    expect(screen.getByRole('link', { name: 'Create my free account' })).toHaveAttribute('href', '/onboarding');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('opens a group on its own photos, and each Moment comes back to that group', async () => {
    const { container } = render(<TryItNow />, { initialEntries: ['/try?feel=heavy'] });
    const numb = screen.getByRole('link', { name: 'I feel numb' });
    expect(numb.querySelector('img')).not.toBeNull();
    expect(numb.getAttribute('href')).toContain('returnTo=%2Ftry%3Ffeel%3Dheavy');
    expect(screen.queryByRole('button', { name: 'Something else' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Get help now' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('keeps nothing until the person asks to keep it', async () => {
    const { container } = render(<MomentReflection momentId="panicky" sessionDetail={did} />);
    fireEvent.click(screen.getByRole('button', { name: 'Better' }));
    expect(screen.getByRole('heading', { name: 'You got through that one.' })).toBeInTheDocument();
    expect(screen.getByText('Cool water')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Try another' })).toHaveAttribute('href', '/try');
    expect(await axe(container)).toHaveNoViolations();
    expect(localStorage.getItem(GUEST_MOMENT_KEY)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Keep it, free' }));
    expect(JSON.parse(localStorage.getItem(GUEST_MOMENT_KEY)!)).toMatchObject({ momentId: 'panicky', helped: 'better', text: 'What I did: cool water, name what is around you\nWhat is loudest?: My heart' });
    expect(insert).not.toHaveBeenCalled();
  });

  it('feeling worse shows what else could help with an account, and claims nothing', async () => {
    const { container } = render(<MomentReflection momentId="panicky" sessionDetail={did} />);
    fireEvent.click(screen.getByRole('button', { name: 'Worse' }));
    expect(screen.getByRole('link', { name: 'Sign up free' })).toHaveAttribute('href', '/onboarding');
    expect(screen.getByText('Find a therapist')).toBeInTheDocument();
    expect(screen.queryByText(/got through/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Keep it, free' })).not.toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('skipping every step claims nothing and offers nothing to keep', () => {
    render(<MomentReflection momentId="panicky" engaged={false} />);
    fireEvent.click(screen.getByRole('button', { name: 'Skip' }));
    expect(screen.queryByText(/got through/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Keep it, free' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Try another' })).toBeInTheDocument();
  });

  it('a kept Moment is saved to the account once, and a failed save is tried again', async () => {
    keepGuestMoment({ momentId: 'panicky', text: 'What I did: cool water', helped: 'better' });
    insert.mockResolvedValueOnce({ error: { message: 'offline' } });
    expect(await adoptGuestMoment('u1')).toBe(false);
    const both = await Promise.all([adoptGuestMoment('u1'), adoptGuestMoment('u1')]);
    expect(both).toEqual([true, false]);
    expect(insert).toHaveBeenCalledTimes(2);
    expect(insert).toHaveBeenLastCalledWith(expect.objectContaining({ user_id: 'u1', moment_type: 'panicky', helped_response: 'better', free_text: 'What I did: cool water' }));
    await waitFor(() => expect(localStorage.getItem(GUEST_MOMENT_KEY)).toBeNull());
  });

  it('a kept Moment older than a day is dropped', async () => {
    localStorage.setItem(GUEST_MOMENT_KEY, JSON.stringify({ momentId: 'low', text: 'x', helped: null, savedAt: Date.now() - 25 * 3600_000 }));
    expect(await adoptGuestMoment('u1')).toBe(false);
    expect(insert).not.toHaveBeenCalled();
  });
});
