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

test('a 4-week plan asks one thing at a time, and Back returns to the question before with its answer', async ({ page }) => {
  await open(page, '/plan/anxiety-fear');
  const story = page.getByLabel('Tell us about the last time anxiety got in the way.');
  await story.fill('I went quiet in a meeting.', { timeout: 20000 });
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('When could it happen again?');
  await page.getByRole('button', { name: 'Back', exact: true }).filter({ visible: true }).first().click();
  await expect(story).toHaveValue('I went quiet in a meeting.');
  await expect(page).toHaveURL(/\/plan\/anxiety-fear$/);
});
