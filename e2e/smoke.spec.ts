import { test, expect } from '@playwright/test';

test('landing page renders in a real browser', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Theralink/i);
});
