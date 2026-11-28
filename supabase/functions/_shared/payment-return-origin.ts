const HTTPS_ORIGIN = /^https:\/\/(([a-z0-9-]+\.)*theralinkapp\.me|[a-z0-9-]+\.lovable\.app|[a-z0-9-]+\.lovableproject\.com)$/;

/** Live Stripe never accepts HTTP returns, including the local development preview. */
export function paymentReturnOrigin(value?: string): string {
  try {
    if (value) {
      const origin = new URL(value).origin;
      if (HTTPS_ORIGIN.test(origin)) return origin;
    }
  } catch { /* Invalid origins return to the canonical app. */ }
  return 'https://theralinkapp.me';
}