import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';

describe('retired Thera Plus checkout', () => {
  it.each([true, false])('never starts a paid checkout (authenticated: %s)', async (authenticated) => {
    // Execute the deployed handler with only auth mocked; Stripe is not available.
    const source = readFileSync('supabase/functions/create-thera-plus-checkout/index.ts', 'utf8').replace(/^import .*;\n/gm, '');
    let handler: (req: Request) => Promise<Response>;
    const verifyJwt = vi.fn().mockResolvedValue({ data: { user: authenticated ? { id: 'u' } : null }, error: null });
    new Function('Deno', 'verifyJwt', 'corsHeaders', source)({ serve: (fn: typeof handler) => { handler = fn; } }, verifyJwt, {});
    const response = await handler!(new Request('https://example.com', { method: 'POST' }));
    expect(response.status).toBe(authenticated ? 410 : 401);
    expect(await response.json()).toEqual({ error: authenticated ? 'Thera Plus is no longer available.' : 'unauthorized' });
  });
});
