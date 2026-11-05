import type { Page } from '@playwright/test';

/**
 * Network-level Supabase mocking for Playwright specs.
 *
 * The app's .env points at a real cloud Supabase project -- these specs
 * must never let a request reach it. installSupabaseMocks() intercepts
 * every REST/Auth/Functions/Storage call this app's client ever issues
 * and answers from an in-memory table store the spec seeds, the same
 * shape the Vitest harness's mockSupabaseClient (src/test/mocks/supabase.ts)
 * already uses for component tests -- just enforced at the HTTP layer
 * instead of the JS-client layer, so the real browser's real network
 * stack is exercised without any request leaving the page.
 *
 * The store is genuinely mutable: an insert from the page is visible to
 * the next read, which is what a real multi-step journey (write a Moment,
 * then load History and see it) needs -- a frozen per-test snapshot isn't
 * enough once a spec has to prove step N's write shows up in step N+1's
 * read, rather than just that each step renders in isolation.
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
type Row = Record<string, unknown>;

/** Parses PostgREST's `col=eq.value` / `col=is.null` query params into a plain filter map. Every other operator (gte, lte, like, ...) is left unenforced -- permissive, not wrong, for reads that don't depend on it. */
function parseEqFilters(url: URL): Record<string, string | null> {
  const filters: Record<string, string | null> = {};
  for (const [key, value] of url.searchParams.entries()) {
    if (['select', 'order', 'limit', 'offset'].includes(key)) continue;
    if (value === 'is.null') filters[key] = null;
    else if (value.startsWith('eq.')) filters[key] = decodeURIComponent(value.slice(3));
  }
  return filters;
}

function matchesFilters(row: Row, filters: Record<string, string | null>): boolean {
  return Object.entries(filters).every(([col, want]) => {
    const have = row[col];
    if (want === null) return have === null || have === undefined;
    return String(have) === want;
  });
}

function applyOrder(rows: Row[], url: URL): Row[] {
  const order = url.searchParams.get('order');
  if (!order) return rows;
  const [col, dir] = order.split('.');
  const sorted = [...rows].sort((a, b) => {
    const av = a[col] as string | number | undefined;
    const bv = b[col] as string | number | undefined;
    if (av === bv) return 0;
    return av! > bv! ? 1 : -1;
  });
  return dir === 'desc' ? sorted.reverse() : sorted;
}

function applyRange(rows: Row[], rangeHeader: string | undefined): Row[] {
  if (!rangeHeader) return rows;
  const [start, end] = rangeHeader.split('-').map(Number);
  return rows.slice(start, end + 1);
}

let idCounter = 0;
function genId(): string {
  idCounter += 1;
  return `mock-row-${Date.now()}-${idCounter}`;
}

/**
 * Routes every request this app's Supabase client can issue:
 *  - REST table reads: `eq`/`is.null` filters, `order`, and the `Range`
 *    header are honoured against the live store; everything else in the
 *    store for that table is returned unfiltered (permissive).
 *  - REST writes: a plain POST inserts (generating `id`/`created_at` when
 *    absent); a POST with `Prefer: resolution=merge-duplicates` upserts,
 *    matching an existing row by `id` if the body has one, else by every
 *    scalar field the body and an existing row share; PATCH updates rows
 *    matching the request's filters; DELETE removes them. Each write is
 *    visible to the very next read against the same table.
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
  // Clone the seed so each test's store starts fresh and mutations never
  // leak into the spec's own seed object (which may be reused per-test).
  const store: Record<string, Row[]> = {};
  for (const [table, rows] of Object.entries(tables)) store[table] = (rows as Row[]).map((r) => ({ ...r }));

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
    const request = route.request();
    const url = new URL(request.url());
    // Path is /rest/v1/<table>, optionally with an rpc/ or a resource id.
    const table = url.pathname.replace('/rest/v1/', '').split('?')[0];
    if (!store[table]) store[table] = [];
    const rows = store[table];
    const method = request.method();
    const filters = parseEqFilters(url);

    if (method === 'GET' || method === 'HEAD') {
      // HEAD is what supabase-js sends for `.select(..., { count: 'exact',
      // head: true })` -- a read, with no body, used only for its
      // Content-Range count header. Must never fall through to the
      // write path below: an empty/undefined body there would silently
      // insert a garbage all-undefined row into this table.
      let result = rows.filter((r) => matchesFilters(r, filters));
      result = applyOrder(result, url);
      result = applyRange(result, request.headers()['range']);
      const headers = { 'content-range': `0-${Math.max(result.length - 1, 0)}/${result.length}` };
      if (method === 'HEAD') {
        await route.fulfill({ status: 200, headers });
        return;
      }
      // .single()/.maybeSingle() set this Accept header and expect a lone
      // object (or null), not an array -- matching real PostgREST, not
      // just this mock's own convenience shape, since the app's own code
      // reads `data.someField` directly on the result of those calls.
      const wantsSingle = (request.headers()['accept'] ?? '').includes('vnd.pgrst.object');
      const body = wantsSingle ? JSON.stringify(result[0] ?? null) : JSON.stringify(result);
      await route.fulfill({ status: 200, contentType: 'application/json', headers, body });
      return;
    }

    if (method === 'DELETE') {
      const toDelete = rows.filter((r) => matchesFilters(r, filters));
      store[table] = rows.filter((r) => !matchesFilters(r, filters));
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(toDelete) });
      return;
    }

    if (method === 'PATCH') {
      const body = request.postDataJSON() as Row;
      const updated: Row[] = [];
      store[table] = rows.map((r) => {
        if (!matchesFilters(r, filters)) return r;
        const merged = { ...r, ...body, updated_at: new Date().toISOString() };
        updated.push(merged);
        return merged;
      });
      // Same single-object contract .select().single() relies on after an
      // insert (see the POST branch below) -- a PATCH chained the same way
      // must not get an array either.
      const wantsSingle = (request.headers()['accept'] ?? '').includes('vnd.pgrst.object');
      const patchBody = wantsSingle ? JSON.stringify(updated[0] ?? null) : JSON.stringify(updated);
      await route.fulfill({ status: 200, contentType: 'application/json', body: patchBody });
      return;
    }

    if (method !== 'POST') {
      // Nothing this app's Supabase client sends should reach here --
      // fulfilling with an empty array is safer than falling into the
      // insert path below with no real body and silently creating a
      // garbage row.
      await route.fulfill({ status: 200, contentType: 'application/json', body: '[]' });
      return;
    }

    // POST: insert, or upsert when the client set the merge-duplicates Prefer.
    const prefer = request.headers()['prefer'] ?? '';
    const isUpsert = prefer.includes('resolution=merge-duplicates');
    const bodyRaw = request.postDataJSON();
    const incoming: Row[] = Array.isArray(bodyRaw) ? bodyRaw : [bodyRaw];
    const now = new Date().toISOString();
    const results: Row[] = [];

    // supabase-js sends .upsert(data, { onConflict: 'col1,col2' }) as this
    // query param -- the real ON CONFLICT target. Without it, matching on
    // "every scalar field the body happens to provide" breaks the moment a
    // caller upserts the same logical row twice with two different partial
    // field sets (e.g. one write sets last_viewed_at, another sets
    // bookmarked): neither body's fields fully match the other's row, so
    // each call would insert a second row instead of merging into one.
    const onConflictCols = url.searchParams.get('on_conflict')?.split(',').map((c) => c.trim()).filter(Boolean);

    for (const entry of incoming) {
      let existingIndex = -1;
      if (isUpsert) {
        if (onConflictCols && onConflictCols.length > 0) {
          existingIndex = rows.findIndex((r) => onConflictCols.every((k) => r[k] === entry[k]));
        } else if (entry.id !== undefined) {
          existingIndex = rows.findIndex((r) => r.id === entry.id);
        } else {
          // No conflict target and no explicit id: match a row that shares
          // every scalar field the body provides (a pragmatic stand-in for
          // an ON CONFLICT target this mock otherwise has no way to know).
          const keys = Object.keys(entry).filter((k) => typeof entry[k] !== 'object');
          existingIndex = rows.findIndex((r) => keys.length > 0 && keys.every((k) => r[k] === entry[k]));
        }
      }
      if (existingIndex >= 0) {
        const merged = { ...rows[existingIndex], ...entry, updated_at: now };
        rows[existingIndex] = merged;
        results.push(merged);
      } else {
        // created_at and completed_at both default to now() at the real
        // schema level (confirmed in types.ts: both are optional on the
        // Insert type but required, non-null on the Row type) -- several
        // write paths (e.g. useActionCompletion.ts's action_completions
        // insert) rely on that DB default and never set completed_at
        // themselves. Defaulting it here too, harmlessly, on every table
        // keeps this mock from being stricter than the real database.
        const created: Row = { id: genId(), created_at: now, completed_at: now, ...entry };
        rows.push(created);
        results.push(created);
      }
    }
    // .insert(...).select().single() (createConversation-style chains) sets
    // the same vnd.pgrst.object Accept header a GET .single() does, and
    // expects one object back, not a one-element array -- without this,
    // callers reading `data.id` off an insert get `undefined` and silently
    // never learn the row's real id.
    const wantsSingleInsert = (request.headers()['accept'] ?? '').includes('vnd.pgrst.object');
    const insertBody = wantsSingleInsert ? JSON.stringify(results[0] ?? null) : JSON.stringify(results);
    await route.fulfill({ status: 201, contentType: 'application/json', body: insertBody });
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
