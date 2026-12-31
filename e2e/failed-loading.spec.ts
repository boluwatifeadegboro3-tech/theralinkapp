import { test, expect, type Page } from '@playwright/test';
import { installSupabaseMocks, seedAuthSession, type TableRows } from './support/mockSupabase';

/**
 * When saved information cannot be read, a screen must say so and offer
 * another try. An empty state would be untrue ("No therapist connected"), and
 * an empty form could be saved over what the person already had.
 */

const REST = 'https://wkhdtaxhbsfuwvyofesz.supabase.co/rest/v1';
const now = new Date().toISOString();

async function open(page: Page, role: 'user' | 'therapist', route: string, broken: string[], tables: TableRows = {}) {
  const user = { id: `e2e-failed-${role}`, email: `failed-${role}@example.com` };
  const state = { down: true, writes: [] as string[] };
  await seedAuthSession(page, user);
  await installSupabaseMocks(page, {
    user,
    tables: {
      profiles: [{
        id: user.id, email: user.email, nickname: 'Robin', eligibility_confirmed: true, onboarding_completed: true,
        onboarding_goals: ['anxiety'], country: 'GB', timezone: 'Europe/London', strikes_count: 0, created_at: now,
        therapist_how_i_work: 'x', welcome_message: 'x', first_session_expectations: 'x',
      }],
      user_roles: [{ user_id: user.id, role }],
      user_preferences: [{ user_id: user.id, language: 'en' }],
      ...tables,
    },
  });
  await page.route(`${REST}/**`, async (r) => {
    const table = new URL(r.request().url()).pathname.replace('/rest/v1/', '');
    const read = ['GET', 'HEAD'].includes(r.request().method()) || table.startsWith('rpc/');
    if (!broken.includes(table)) return r.fallback();
    if (!read) state.writes.push(table);
    if (!state.down || !read) return r.fallback();
    await r.fulfill({ status: 400, contentType: 'application/json', body: '{"message":"Simulated outage"}' });
  });
  await page.goto(route);
  return state;
}

const failed = (page: Page) => page.getByRole('alert').filter({ has: page.getByRole('button', { name: /try again/i }) }).first();

const CLIENT_SCREENS: { route: string; broken: string[]; untrue: RegExp }[] = [
  { route: '/my-therapist', broken: ['therapist_clients'], untrue: /someone in your corner/i },
  { route: '/progress', broken: ['check_ins'], untrue: /starts with one check-in/i },
  { route: '/progress?tab=report', broken: ['check_ins'], untrue: /after a few more check-ins/i },
  { route: '/progress?tab=steady', broken: ['check_ins'], untrue: /shows after a few more check-ins/i },
  { route: '/progress?tab=more', broken: ['therapist_clients'], untrue: /only these words are sent/i },
  { route: '/memory', broken: ['check_ins', 'captured_moments', 'user_memory_facts'], untrue: /nothing yet|will show here/i },
  { route: '/saved', broken: ['user_tool_entries'], untrue: /nothing in progress/i },
  { route: '/journal/entry/entry-1', broken: ['check_ins'], untrue: /no longer here/i },
  { route: '/session/session-1', broken: ['therapist_client_video_sessions'], untrue: /cancelled or moved/i },
  { route: '/invitations', broken: ['client_invitations'], untrue: /no invitations yet/i },
  { route: '/support/tickets', broken: ['support_tickets'], untrue: /nothing sent yet/i },
  { route: '/notifications', broken: ['notifications'], untrue: /all caught up|nothing new/i },
  { route: '/focus/goal', broken: ['wellbeing_goals'], untrue: /nothing in focus/i },
  { route: '/tracks', broken: ['user_track_progress'], untrue: /haven't started one/i },
  { route: '/therapists/therapist-9', broken: ['rpc/get_discoverable_therapists', 'therapist_profiles_public', 'rpc/get_connected_therapist_display'], untrue: /therapist not found/i },
  { route: '/intake/connection-1', broken: ['therapist_clients'], untrue: /couldn't find that connection/i },
];

for (const { route, broken, untrue } of CLIENT_SCREENS) {
  test(`${route} says it could not load, then recovers`, async ({ page }) => {
    const state = await open(page, 'user', route, broken);
    await expect(failed(page)).toBeVisible({ timeout: 20000 });
    await expect(page.getByText(untrue)).toHaveCount(0);
    state.down = false;
    await failed(page).getByRole('button', { name: /try again/i }).click();
    await expect(failed(page)).toHaveCount(0, { timeout: 15000 });
  });
}

test('circles do not claim there are none when they could not load', async ({ page }) => {
  await open(page, 'user', '/circles', ['rpc/get_discoverable_circles'], { app_pause_state: [{ key: 'pause_circles', enabled: false }] });
  await expect(page.getByText(/could not load the circles/i)).toBeVisible({ timeout: 20000 });
  await expect(page.getByText(/no circles are open/i)).toHaveCount(0);
});

test('notification choices that did not load cannot be changed or overwritten', async ({ page }) => {
  const state = await open(page, 'user', '/settings/notifications', ['user_preferences']);
  await expect(failed(page)).toBeVisible({ timeout: 20000 });
  await expect(page.getByRole('switch', { name: /your week/i })).toHaveCount(0);
  expect(state.writes).toEqual([]);
});

test('focus areas that did not load cannot be replaced', async ({ page }) => {
  await open(page, 'user', '/profile/focus-areas', []);
  await page.route(`${REST}/profiles?*select=life_experiences%2Ccustom_focus_areas%2Cfocus_area_context*`, (r) =>
    r.fulfill({ status: 400, contentType: 'application/json', body: '{"message":"Simulated outage"}' }));
  await page.reload();
  await expect(failed(page)).toBeVisible({ timeout: 20000 });
  await expect(page.getByText("I can't switch my mind off")).toHaveCount(0);
});

const CASELOAD: TableRows = {
  therapist_clients: [{
    id: 'connection-1', therapist_user_id: 'e2e-failed-therapist', client_user_id: 'client-1', external_client_id: null,
    status: 'active', connected_at: now, invited_at: now, is_demo: false, is_locked_by_billing: false,
    settings: { invited_by_client: true },
  }],
  therapist_client_private_details: [{
    therapist_client_id: 'connection-1',
    details: { custom_label: 'Sam from Tuesdays', milestones: ['Slept through the night', 'Called a friend'], observations: 'Private words' },
  }],
};

test('a therapist is never told to add a first client when the list did not load', async ({ page }) => {
  const state = await open(page, 'therapist', '/therapist', ['therapist_clients'], CASELOAD);
  await expect(failed(page)).toBeVisible({ timeout: 20000 });
  await expect(page.getByText(/add your first client/i)).toHaveCount(0);
  state.down = false;
  await failed(page).getByRole('button', { name: /try again/i }).click();
  await expect(page.getByText(/could not load|couldn't load your dashboard/i)).toHaveCount(0, { timeout: 15000 });
  await expect(page.getByText(/add your first client/i)).toHaveCount(0);
});

test('a therapist is warned when safety flags did not load', async ({ page }) => {
  await open(page, 'therapist', '/therapist', ['rpc/get_client_risk_flags_for_therapist_batch'], CASELOAD);
  await expect(page.getByText(/do not read this page as all clear/i)).toBeVisible({ timeout: 20000 });
});

test('an outage does not tell a therapist they have lost access to a client', async ({ page }) => {
  await open(page, 'therapist', '/therapist/client/client-1', ['therapist_clients'], CASELOAD);
  await expect(page.getByRole('button', { name: /try again/i })).toBeVisible({ timeout: 20000 });
  await expect(page).toHaveURL(/client=client-1/);
  await expect(page.getByText(/access denied/i)).toHaveCount(0);
});

test("a therapist's private notes are never written where the client can read them", async ({ page }) => {
  const exposed: string[] = [];
  page.on('request', (r) => { if (r.method() !== 'GET' && r.url().includes('/rest/v1/therapist_clients')) exposed.push(r.postData() ?? ''); });
  await open(page, 'therapist', '/therapist?tab=workspace&client=client-1&wtab=plan', [], CASELOAD);
  const saved = page.waitForRequest((r) => r.url().includes('/rpc/save_therapist_client_private_details'));
  const skip = page.getByRole('button', { name: /skip tour/i });
  await page.addLocatorHandler(skip, async () => { await skip.click(); });
  await expect(page.getByText('Sam from Tuesdays').filter({ visible: true }).first()).toBeVisible({ timeout: 20000 });
  await page.locator('summary', { hasText: /milestones/i }).click();
  await page.getByRole('button', { name: /Slept through the night/ }).click();
  expect((await saved).postDataJSON()).toMatchObject({
    p_therapist_client_id: 'connection-1',
    p_changes: { milestones: ['Called a friend'], observations: 'Private words' },
  });
  expect(exposed.join()).not.toContain('Private words');
});

test('private notes that did not load say so', async ({ page }) => {
  await open(page, 'therapist', '/therapist?tab=workspace&client=client-1&wtab=plan', ['therapist_client_private_details'], CASELOAD);
  const skip = page.getByRole('button', { name: /skip tour/i });
  await page.addLocatorHandler(skip, async () => { await skip.click(); });
  await expect(failed(page)).toBeVisible({ timeout: 20000 });
  await expect(page.getByText('Private words')).toHaveCount(0);
});
