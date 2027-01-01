import { test, expect, type Page } from '@playwright/test';
import { installSupabaseMocks, seedAuthSession } from './support/mockSupabase';

const user = { id: 'e2e-shorter-1', email: 'shorter@example.com' };

async function open(page: Page, route: string) {
  await seedAuthSession(page, user);
  await installSupabaseMocks(page, {
    user,
    tables: {
      profiles: [{ id: user.id, email: user.email, nickname: 'Robin', eligibility_confirmed: true, onboarding_completed: true, onboarding_goals: ['anxiety'], country: 'GB', timezone: 'Europe/London', strikes_count: 0, created_at: new Date().toISOString() }],
      user_roles: [{ user_id: user.id, role: 'user' }],
      user_preferences: [{ user_id: user.id, language: 'en' }],
    },
  });
  await page.goto(route);
}

test('Moments open one group first, and Back from a Moment finds the opened group still open', async ({ page }) => {
  await open(page, '/moments');
  const heavy = page.getByRole('button', { name: 'I feel heavy' });
  await expect(heavy).toHaveAttribute('aria-expanded', 'false', { timeout: 20000 });
  await heavy.click();
  await page.getByRole('link', { name: 'I feel ashamed' }).click();
  await expect(page).toHaveURL(/moments\/ashamed/);
  await page.goBack();
  await expect(heavy).toHaveAttribute('aria-expanded', 'true', { timeout: 20000 });
});

for (const [from, to] of [['/sprint', /\/dashboard$/], ['/ritual/evening', /\/moments\/cant-sleep$/], ['/focus/goal', /\/focus\/steps$/], ['/focus/new', /\/focus\/steps$/], ['/progress/area/sleep', /\/progress$/], ['/reset', /\/moments\/anxious$/]] as const) {
  test(`an old link to ${from} opens the closest page we have`, async ({ page }) => {
    await open(page, from);
    await expect(page).toHaveURL(to, { timeout: 20000 });
  });
}

test('an old link to a 4-week plan opens Home, where Today\'s focus gives the daily step', async ({ page }) => {
  await open(page, '/plan/anxiety-fear');
  await expect(page).toHaveURL(/\/dashboard$/, { timeout: 20000 });
});
