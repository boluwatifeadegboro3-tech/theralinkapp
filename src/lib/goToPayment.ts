/**
 * Sends the person to a Stripe page (Checkout, the billing portal, Connect
 * onboarding). Stripe pages refuse to load inside a frame, so when Theralink
 * itself runs framed (for example in the Lovable preview) the page would sit
 * blank. Framed → open Stripe in a new tab; otherwise go there in this tab.
 */
export function isFramed(): boolean {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function goToPayment(url: string): void {
  if (isFramed()) {
    const win = window.open(url, '_blank', 'noopener,noreferrer');
    if (win) return;
  }
  window.location.assign(url);
}
