import { test, expect } from '@playwright/test';
import { installSupabaseMocks, seedAuthSession } from './support/mockSupabase';

const USER = { id: 'e2e-clear', email: 'clear@example.com' };

test('the button for making your own Moment is big enough to tap and leads to the writing page, and photo titles stay light in dark mode', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('theme', 'dark'));
  await seedAuthSession(page, USER);
  await installSupabaseMocks(page, { user: USER, tables: {
    profiles: [{ id: USER.id, email: USER.email, nickname: 'Robin', eligibility_confirmed: true, onboarding_completed: true, onboarding_goals: ['anxiety'], country: 'GB', timezone: 'Europe/London', strikes_count: 0, created_at: new Date().toISOString() }],
    user_roles: [{ user_id: USER.id, role: 'user' }],
    user_preferences: [{ user_id: USER.id, language: 'en' }],
  } });
  await page.goto('/moments');
  const own = page.getByRole('link', { name: /make your own moment/i });
  await expect(own).toBeVisible({ timeout: 15000 });
  expect((await own.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(page.locator('html')).toHaveClass(/dark/);
  const lightness = await page.getByRole('heading', { level: 1 }).first().evaluate((el) => {
    const [r, g, b] = getComputedStyle(el).color.match(/[\d.]+/g)!.map(Number);
    return (r + g + b) / 3;
  });
  expect(lightness).toBeGreaterThan(200);

  await own.click();
  await expect(page).toHaveURL(/\/moments\/custom$/);
  await page.getByLabel(/what's going on/i).fill('my girlfriend dumped me');
  await expect(page.getByRole('link', { name: /after a breakup/i })).toBeVisible();
});

test('sign-up counts only the steps someone will see', async ({ page }) => {
  await page.goto('/onboarding');
  await page.getByRole('textbox').first().fill('Robin');
  await page.getByRole('button', { name: /^continue/i }).last().click();
  await page.getByText('Not yet', { exact: true }).click();
  await expect(page.getByText('Step 2 of 4').first()).toBeAttached();
  await page.getByRole('button', { name: /^continue/i }).last().click();
  await expect(page.getByText('Step 3 of 4').first()).toBeAttached();
});
