// Exact return addresses only: the live site and this project's own preview.
// A wildcard such as "*.lovable.app" would let a caller send the post-payment
// redirect to someone else's app.
const ALLOWED_ORIGINS = [
  "https://theralinkapp.me",
  "https://www.theralinkapp.me",
  "https://theralinkapp.lovable.app",
  "https://preview--theralinkapp.lovable.app",
  "https://id-preview--b78ebab1-2e1a-488f-b95f-c487bb4126ab.lovable.app",
];

export function returnOrigin(value: unknown): string {
  if (typeof value !== "string") return ALLOWED_ORIGINS[0];
  try {
    const origin = new URL(value).origin;
    if (ALLOWED_ORIGINS.includes(origin)) return origin;
  } catch { /* fall through */ }
  return ALLOWED_ORIGINS[0];
}
