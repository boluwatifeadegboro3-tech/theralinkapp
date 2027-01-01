import { test, expect, type Page } from '@playwright/test';
import { installSupabaseMocks, seedAuthSession } from './support/mockSupabase';

const user = { id: 'e2e-replaced-1', email: 'replaced@example.com' };

async function open(page: Page, route: string, ladder: unknown[] = []) {
  await seedAuthSession(page, user);
  await installSupabaseMocks(page, {
    user,
    tables: {
      profiles: [{ id: user.id, email: user.email, nickname: 'Robin', eligibility_confirmed: true, onboarding_completed: true, onboarding_goals: ['anxiety'], country: 'GB', timezone: 'Europe/London', strikes_count: 0, created_at: new Date().toISOString() }],
      user_roles: [{ user_id: user.id, role: 'user' }],
      user_preferences: [{ user_id: user.id, language: 'en' }],
      exposure_ladder_items: ladder,
    },
  });
  await page.goto(route);
}

const step = { id: 'step-1', user_id: user.id, fear_description: 'Stand by the lift', intensity_level: 3, order_index: 0, attempts: 2, successful_attempts: 1, last_attempt_at: null, notes: null, created_at: new Date().toISOString() };

test('links to an exercise that was replaced open the one that took its place', async ({ page }) => {
  await open(page, '/toolkit?tool=exposure-ladder');
  await expect(page.getByRole('heading', { level: 1, name: 'Build your fear ladder' })).toBeVisible({ timeout: 20000 });
  await expect(page.getByRole('button', { name: 'Open the ladder you made before' })).toHaveCount(0);
});

test('someone who made an older ladder can still carry on with it', async ({ page }) => {
  await open(page, '/toolkit?tool=fear-first-ladder', [step]);
  await page.getByRole('button', { name: 'Open the ladder you made before' }).click({ timeout: 20000 });
  await expect(page.getByText('Stand by the lift')).toBeVisible();
});

test('a saved step opens the older ladder itself', async ({ page }) => {
  await open(page, '/toolkit?tool=exposure-ladder&entryId=step-1', [step]);
  await expect(page.getByText('Stand by the lift')).toBeVisible({ timeout: 20000 });
});

test('the address of a merged read opens the read it joined', async ({ page }) => {
  await open(page, '/library/rumination');
  await expect(page.getByRole('heading', { level: 1, name: 'Overthinking and going over things' })).toBeVisible({ timeout: 20000 });
  await expect(page).toHaveURL(/\/library\/overthinking-exhaustion$/);
});
