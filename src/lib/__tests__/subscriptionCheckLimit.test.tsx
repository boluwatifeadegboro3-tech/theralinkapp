import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, act, fireEvent } from '@testing-library/react';

const invoke = vi.fn();
const auth = { user: { id: 'u1' }, session: { access_token: 't' }, userRole: 'client', profile: null };

vi.mock('@/lib/auth', () => ({ useAuth: () => ({ ...auth, session: { ...auth.session } }) }));
vi.mock('@/lib/goToPayment', () => ({ goToPayment: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    auth: { getSession: async () => ({ data: { session: { access_token: 't' } } }) },
    functions: { invoke: (...args: unknown[]) => invoke(...args) },
    from: () => ({ select: () => ({ eq: () => ({ gt: async () => ({ data: [] }) }) }) }),
  },
}));

import { SubscriptionProvider, useSubscriptionContext, tooManyRequestsWaitMs } from '@/lib/subscription-context';

function Probe() {
  const { loading, tier, checkSubscription } = useSubscriptionContext();
  return <><p>{loading ? 'loading' : tier}</p><button type="button" onClick={() => void checkSubscription()}>Check again</button></>;
}
const checkAgain = () => act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Check again' })); });

const paid = { data: { subscribed: true, tier: 'premium', subscription_end: null, product_id: 'p' }, error: null };
const tooMany = () => ({
  data: null,
  error: Object.assign(new Error('Edge Function returned a non-2xx status code'), {
    context: new Response('{"error":"Too many requests"}', { status: 429, headers: { 'Retry-After': '40' } }),
  }),
});

describe('subscription check stays inside the server limit', () => {
  beforeEach(() => invoke.mockReset());

  it('reads the wait the server asks for', async () => {
    expect(await tooManyRequestsWaitMs(tooMany().error)).toBe(40_000);
    expect(await tooManyRequestsWaitMs(new Error('boom'))).toBeNull();
  });

  it('asks once however often the screen redraws with a refreshed session', async () => {
    invoke.mockResolvedValue(paid);
    const view = render(<SubscriptionProvider><Probe /></SubscriptionProvider>);
    await waitFor(() => expect(screen.getByText('premium')).toBeInTheDocument());
    for (let i = 0; i < 5; i++) view.rerender(<SubscriptionProvider><Probe /></SubscriptionProvider>);
    expect(invoke).toHaveBeenCalledTimes(1);
  });

  it('keeps a subscriber subscribed and stops asking after "too many requests"', async () => {
    invoke.mockResolvedValueOnce(paid);
    render(<SubscriptionProvider><Probe /></SubscriptionProvider>);
    await waitFor(() => expect(screen.getByText('premium')).toBeInTheDocument());

    invoke.mockResolvedValueOnce(tooMany());
    await checkAgain();
    await waitFor(() => expect(invoke).toHaveBeenCalledTimes(2));
    expect(screen.getByText('premium')).toBeInTheDocument();

    await checkAgain();
    expect(invoke).toHaveBeenCalledTimes(2);
  });
});
