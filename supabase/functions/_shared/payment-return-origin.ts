// Exact return addresses only: the live site and this project's own preview.
// A wildcard such as "*.lovable.app" would let a caller send the post-payment
// redirect to someone else's app.
const ALLOWED_ORIGINS = [
  'https://theralinkapp.me',
  'https://www.theralinkapp.me',
  'https://theralinkapp.lovable.app',
  'https://preview--theralinkapp.lovable.app',
  'https://id-preview--b78ebab1-2e1a-488f-b95f-c487bb4126ab.lovable.app',
];

/** Live Stripe never accepts HTTP returns, including the local development preview. */
export function paymentReturnOrigin(value?: string): string {
  try {
    if (value) {
      const origin = new URL(value).origin;
      if (ALLOWED_ORIGINS.includes(origin)) return origin;
    }
  } catch { /* Invalid origins return to the canonical app. */ }
  return ALLOWED_ORIGINS[0];
}

/**
 * Where in the therapist console a Stripe page returns to. Only console
 * addresses are accepted, so a caller cannot send the return anywhere else.
 */
export function therapistReturnPath(value?: string): string {
  const fallback = '/therapist?view=admin';
  if (!value || !/^\/therapist(\?[A-Za-z0-9=&_%-]{0,200})?$/.test(value)) return fallback;
  const [path, query = ''] = value.split('?');
  const params = new URLSearchParams(query);
  params.delete('payments');
  const rest = params.toString();
  return rest ? `${path}?${rest}` : path;
}
