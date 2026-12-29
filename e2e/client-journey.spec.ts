import { test, expect } from '@playwright/test';
import { installSupabaseMocks, seedAuthSession } from './support/mockSupabase';

const CLIENT_USER = { id: 'e2e-client-1', email: 'client@example.com' };

const PROFILE_ROW = {
  id: CLIENT_USER.id,
  email: CLIENT_USER.email,
  nickname: 'Avery',
  eligibility_confirmed: true,
  onboarding_completed: true,
  onboarding_goals: ['anxiety', 'stress'],
  country: 'US',
  timezone: 'America/New_York',
  strikes_count: 0,
  created_at: new Date().toISOString(),
  referral_code: null,
  organization_id: null,
};

test.describe('Client journey', () => {
  test.beforeEach(async ({ page }) => {
    await seedAuthSession(page, CLIENT_USER);
    await installSupabaseMocks(page, {
      user: CLIENT_USER,
      tables: {
        profiles: [PROFILE_ROW],
        user_roles: [{ user_id: CLIENT_USER.id, role: 'user' }],
        user_preferences: [{ user_id: CLIENT_USER.id, language: 'en' }],
      },
    });
  });

  test('signed-in client reaches the Toolkit and opens an exercise', async ({ page }) => {
    await page.goto('/toolkit');

    // The real app shell renders (header/nav), not the /auth redirect a
    // signed-out visitor would get.
    await expect(page.getByRole('heading', { level: 1, name: 'Toolkit' })).toBeVisible({ timeout: 15000 });

    // Open the "Anxious" topic, then a tool from its page, the same taps a
    // client would make.
    const topic = page.getByRole('button', { name: 'Anxious', exact: true });
    await expect(topic).toBeVisible({ timeout: 15000 });
    await topic.click();
    await expect(page.getByRole('heading', { level: 1, name: /anxious/i })).toBeVisible();
    await page.getByRole('button', { name: /^see all/i }).click();

    const toolCard = page.getByRole('button', { name: /tipp/i }).first();
    await expect(toolCard).toBeVisible();
    await toolCard.click();

    // The tool's own detail view rendered -- real client-side navigation,
    // not a dead link or a blank screen. The page header's <h1> is the
    // reliable signal; the tool card's own <h3> matches the same text.
    await expect(page.getByRole('heading', { level: 1, name: 'TIPP skill' })).toBeVisible();
  });
});
