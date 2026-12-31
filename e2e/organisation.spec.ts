import { test, expect, type Page } from '@playwright/test';
import { installSupabaseMocks, seedAuthSession } from './support/mockSupabase';

const user = { id: 'e2e-org-1', email: 'org@example.com' };
const REST = 'https://wkhdtaxhbsfuwvyofesz.supabase.co/rest/v1';
const now = new Date().toISOString();

async function open(page: Page, route: string, role = 'admin') {
  const state = { down: false };
  await seedAuthSession(page, user);
  await installSupabaseMocks(page, {
    user,
    tables: {
      profiles: [{ id: user.id, email: user.email, nickname: 'Robin', eligibility_confirmed: true, onboarding_completed: true, onboarding_goals: [], country: 'GB', timezone: 'Europe/London', strikes_count: 0, created_at: now, organization_id: 'org-1' }],
      user_roles: [{ user_id: user.id, role: 'user' }],
      user_preferences: [{ user_id: user.id, language: 'en' }],
      organizations: [{ id: 'org-1', name: 'Northbridge', type: 'company', logo_url: null, settings: {} }],
      organization_members: [{ id: 'm1', organization_id: 'org-1', user_id: user.id, role, joined_at: now }],
      organization_licenses: [{ id: 'l1', organization_id: 'org-1', seat_count: 50, used_seats: 1, license_type: 'standard', billing_period: 'monthly', expires_at: null }],
      organization_departments: [], org_invite_codes: [],
    },
  });
  const people = ['Robin', 'Sam'].map((nickname, i) => ({ id: `m${i}`, user_id: i ? 'u2' : user.id, role: i ? 'member' : 'admin', joined_at: now, department_id: null, nickname, email: 'x@example.com' }));
  await page.route(`${REST}/rpc/org_*`, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(r.request().url().includes('org_members_list') ? people : []) }));
  await page.route(`${REST}/organizations*`, (r) => (state.down ? r.fulfill({ status: 400, contentType: 'application/json', body: '{"message":"Simulated outage"}' }) : r.fallback()));
  return { state, go: () => page.goto(route) };
}

test('moves between the four places and Back returns to the organisation home', async ({ page }) => {
  await (await open(page, '/enterprise')).go();
  const nav = page.getByRole('navigation', { name: 'Your organisation' });
  await expect(page.getByRole('heading', { level: 1, name: 'Northbridge' })).toBeVisible({ timeout: 20000 });
  await nav.getByRole('button', { name: 'People' }).click();
  await expect(page).toHaveURL(/tab=people/);
  await expect(page.getByText('Sam', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: /^(Back|Overview)$/ }).first().click();
  await expect(page.getByRole('heading', { level: 1, name: 'Northbridge' })).toBeVisible();
});

test('a link to an earlier tab opens the right place', async ({ page }) => {
  await (await open(page, '/enterprise?tab=billing')).go();
  await expect(page.getByRole('heading', { level: 1, name: 'More' })).toBeVisible({ timeout: 20000 });
});

test('a failed read offers another try and never opens the sign-up page', async ({ page }) => {
  const { state, go } = await open(page, '/enterprise');
  state.down = true;
  await go();
  const again = page.getByRole('button', { name: /try again/i }).first();
  await expect(again).toBeVisible({ timeout: 20000 });
  await expect(page).toHaveURL(/\/enterprise$/);
  state.down = false;
  await again.click();
  await expect(page.getByRole('heading', { level: 1, name: 'Northbridge' })).toBeVisible();
});

test('a member sees what they are given, never the people list', async ({ page }) => {
  await (await open(page, '/enterprise?tab=people', 'member')).go();
  await expect(page.getByRole('button', { name: 'See the support they offer' })).toBeVisible({ timeout: 20000 });
  await expect(page.getByText('Sam', { exact: true })).toHaveCount(0);
});

test('an invite link opened without an account asks for one', async ({ page }) => {
  await installSupabaseMocks(page, { user, tables: {} });
  await page.goto('/enterprise/setup?join=1&code=NORTH24');
  await page.getByRole('button', { name: 'Create an account to join' }).click({ timeout: 20000 });
  await expect(page).toHaveURL(/\/auth\?mode=signup&redirect=.*NORTH24/);
});

for (const way of ['straight after signing up', 'from the confirmation email in another tab']) {
  test(`a new account goes back to the invite and joins, ${way}`, async ({ page }) => {
    await seedAuthSession(page, user);
    await installSupabaseMocks(page, {
      user,
      tables: {
        profiles: [{ id: user.id, email: user.email, nickname: null, eligibility_confirmed: true, onboarding_completed: false, onboarding_goals: [], strikes_count: 0, created_at: now, organization_id: null }],
        user_roles: [{ user_id: user.id, role: 'user' }], user_preferences: [{ user_id: user.id, language: 'en' }],
      },
    });
    const codes: string[] = [];
    await page.route(`${REST}/rpc/join_organization_via_invite`, (r) => { codes.push(r.request().postDataJSON().p_code); return r.fulfill({ status: 200, contentType: 'application/json', body: '{"success":true}' }); });
    const invite = '/enterprise/setup?join=1&invite=NORTH24';
    if (way.startsWith('straight')) await page.goto(`/auth?mode=signup&redirect=${encodeURIComponent(invite)}`);
    else {
      await page.addInitScript(() => {
        if (sessionStorage.getItem('seeded')) return;
        sessionStorage.setItem('seeded', '1');
        localStorage.setItem('theralink_draft_organisation_v1', JSON.stringify({ code: 'NORTH24', savedAt: Date.now() }));
      });
      await page.goto('/');
    }
    await page.getByRole('button', { name: /^Join Organi[sz]ation$/ }).click({ timeout: 25000 });
    await expect.poll(() => codes).toEqual(['NORTH24']);
  });
}
