import type { Page } from '@playwright/test';

/**
 * Network-level Supabase mocking for Playwright specs.
 *
 * The app's .env points at a real cloud Supabase project -- these specs
 * must never let a request reach it. installSupabaseMocks() intercepts
 * every REST/Auth/Functions/Storage call this app's client ever issues
 * and answers from an in-memory table map the spec controls, the same
 * shape the Vitest harness's mockSupabaseClient (src/test/mocks/supabase.ts)
 * already uses for component tests -- just enforced at the HTTP layer
 * instead of the JS-client layer, so the real browser's real network
 * stack is exercised without any request leaving the page.
 */

const SUPABASE_URL = 'https://wkhdtaxhbsfuwvyofesz.supabase.co';
const PROJECT_REF = 'wkhdtaxhbsfuwvyofesz';

export interface MockSession {
  id: string;
  email: string;
  role?: string;
}

/** A fixed-shape Supabase v2 auth session, valid for the lifetime of a test run. */
export function buildSessionPayload(user: MockSession) {
  const now = Math.floor(Date.now() / 1000);
  return {
    access_token: `mock-access-token-${user.id}`,
    refresh_token: `mock-refresh-token-${user.id}`,
    expires_in: 86400,
    expires_at: now + 86400,
    token_type: 'bearer',
    user: {
      id: user.id,
      aud: 'authenticated',
      role: 'authenticated',
      email: user.email,
      app_metadata: { provider: 'email' },
      user_metadata: {},
      created_at: new Date().toISOString(),
    },
  };
}

/**
 * Seeds localStorage with a logged-in session *before* the app's first
 * script runs, so supabase-js restores it on load instead of redirecting
 * to /auth. Must be called before page.goto().
 */
export async function seedAuthSession(page: Page, user: MockSession) {
  const payload = buildSessionPayload(user);
  const storageKey = `sb-${PROJECT_REF}-auth-token`;
  await page.addInitScript(
    ({ key, value }) => {
      window.localStorage.setItem(key, JSON.stringify(value));
    },
    { key: storageKey, value: payload },
  );
}

export type TableRows = Record<string, unknown[]>;

/**
 * Routes every request this app's Supabase client can issue:
 *  - REST (table reads/writes): answered from `tables[tableName]`, or an
 *    empty array if the spec didn't seed that table.
 *  - Auth (session refresh / getUser): answered with the same session
 *    seedAuthSession() installed, so a background refresh never 404s.
 *  - Edge Functions / Storage: answered with an empty success body by
 *    default; pass `functions` to stub a specific function's response.
 */
export async function installSupabaseMocks(
  page: Page,
  options: { user: MockSession; tables?: TableRows; functions?: Record<string, unknown> } = { user: { id: 'anon', email: 'anon@example.com' } },
) {
  const { user, tables = {}, functions = {} } = options;

  await page.route(`${SUPABASE_URL}/auth/v1/**`, async (route) => {
    const url = route.request().url();
    if (url.includes('/auth/v1/user')) {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(buildSessionPayload(user).user) });
      return;
    }
    // token refresh / any other auth call: hand back a fresh-looking session.
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(buildSessionPayload(user)) });
  });

  await page.route(`${SUPABASE_URL}/rest/v1/**`, async (route) => {
    const url = new URL(route.request().url());
    // Path is /rest/v1/<table>, optionally with an rpc/ or a resource id.
    const table = url.pathname.replace('/rest/v1/', '').split('?')[0];
    const rows = tables[table] ?? [];
    const method = route.request().method();
    if (method === 'GET') {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(rows) });
      return;
    }
    // insert/update/upsert/delete: echo back something truthy so the
    // caller's `.select()` chains and success branches resolve normally.
    await route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify(rows[0] ? [rows[0]] : []) });
  });

  await page.route(`${SUPABASE_URL}/functions/v1/**`, async (route) => {
    const url = new URL(route.request().url());
    const fn = url.pathname.replace('/functions/v1/', '');
    const body = functions[fn] ?? {};
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  });

  await page.route(`${SUPABASE_URL}/storage/v1/**`, async (route) => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
  });

  await page.route(`${SUPABASE_URL}/realtime/v1/**`, async (route) => {
    await route.abort();
  });
}
