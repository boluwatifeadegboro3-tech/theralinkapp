import { test, expect, type Page } from '@playwright/test';
import { installSupabaseMocks, seedAuthSession } from './support/mockSupabase';

const user = { id: 'e2e-exercise-1', email: 'exercise@example.com' };

async function open(page: Page, route: string, entries: unknown[] = []) {
  await seedAuthSession(page, user);
  await installSupabaseMocks(page, {
    user,
    tables: {
      profiles: [{ id: user.id, email: user.email, nickname: 'Robin', eligibility_confirmed: true, onboarding_completed: true, onboarding_goals: ['anxiety'], country: 'GB', timezone: 'Europe/London', strikes_count: 0, created_at: new Date().toISOString() }],
      user_roles: [{ user_id: user.id, role: 'user' }],
      user_preferences: [{ user_id: user.id, language: 'en' }],
      user_tool_entries: entries,
    },
  });
  await page.goto(route);
}

test('an exercise asks one thing at a time, and leaving with answers asks first', async ({ page }) => {
  await open(page, '/toolkit?tool=fear-prediction-test');
  await page.getByRole('button', { name: 'Begin' }).click({ timeout: 20000 });
  const box = page.locator('#main-content textarea');
  await box.fill('Go to the team lunch.');
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.getByRole('button', { name: 'Back', exact: true }).filter({ visible: true }).first().click();
  await expect(box).toHaveValue('Go to the team lunch.');
  await page.getByRole('button', { name: 'Back', exact: true }).filter({ visible: true }).first().click();
  await expect(page.getByRole('button', { name: 'Begin' })).toBeVisible();
  await page.getByRole('button', { name: /^Back/ }).filter({ visible: true }).first().click();
  await expect(page.getByRole('alertdialog')).toBeVisible();
});

test('a plan whose time has come opens at how it went', async ({ page }) => {
  await open(page, '/toolkit?tool=mood-activity-plan', [{
    id: 'e1', user_id: user.id, tool_type: 'lib_mood_activity_plan', completed_at: null, dismissed_at: null, created_at: new Date().toISOString(), follow_up_at: new Date(Date.now() - 60000).toISOString(),
    entry_data: { title: 'Small things', answers: {}, state: { picks: {}, own: {}, when: {}, days: {}, each: {} } },
  }]);
  await expect(page.getByRole('button', { name: 'See what you found' })).toBeVisible({ timeout: 20000 });
});
