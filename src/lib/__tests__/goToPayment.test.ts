import { afterEach, describe, expect, it, vi } from 'vitest';
import { goToPayment } from '@/lib/goToPayment';

describe('goToPayment', () => {
  afterEach(() => vi.restoreAllMocks());

  it('opens Stripe in a new tab when Theralink is framed', () => {
    vi.spyOn(window, 'top', 'get').mockReturnValue({} as Window);
    const open = vi.spyOn(window, 'open').mockReturnValue({} as Window);
    goToPayment('https://checkout.stripe.com/c/pay/x');
    expect(open).toHaveBeenCalledWith('https://checkout.stripe.com/c/pay/x', '_blank', 'noopener,noreferrer');
  });

  it('stays in the same tab when not framed', () => {
    const open = vi.spyOn(window, 'open');
    const assign = vi.fn();
    vi.spyOn(window, 'location', 'get').mockReturnValue({ assign } as unknown as Location);
    goToPayment('https://checkout.stripe.com/c/pay/x');
    expect(open).not.toHaveBeenCalled();
    expect(assign).toHaveBeenCalledWith('https://checkout.stripe.com/c/pay/x');
  });
});
