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
      user_daily_plans: [], user_daily_plan_days: [],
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

test('a daily plan asks one question at a time, and Back returns to the question before with its answer', async ({ page }) => {
  await open(page, '/plan/anxiety-fear');
  await page.getByRole('button', { name: 'Nights' }).click({ timeout: 20000 });
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('What would you like to be able to do?');
  await page.getByRole('button', { name: 'Back', exact: true }).filter({ visible: true }).first().click();
  await expect(page.getByLabel('In your own words')).toHaveValue('nights');
  await expect(page).toHaveURL(/\/plan\/anxiety-fear$/);
});
