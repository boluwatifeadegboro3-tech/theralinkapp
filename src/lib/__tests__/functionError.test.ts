import { describe, it, expect } from 'vitest';
import { readFunctionError } from '../functionError';

describe('readFunctionError', () => {
  it('reads the Stripe Connect code from an error response body', async () => {
    const context = new Response(JSON.stringify({ code: 'connect_not_enabled', error: 'Not switched on' }), { status: 409 });
    expect(await readFunctionError({ context }, null)).toEqual({ code: 'connect_not_enabled', error: 'Not switched on' });
  });
  it("reads the therapist-not-set-up reason for the client's Pay now", async () => {
    const context = new Response(JSON.stringify({ error: "Your therapist doesn't take card payments yet." }), { status: 409 });
    expect((await readFunctionError({ context }, null))?.error).toBe("Your therapist doesn't take card payments yet.");
  });
  it('returns null when the body is not JSON', async () => {
    expect(await readFunctionError({ context: new Response('oops', { status: 500 }) }, null)).toBeNull();
  });
});
