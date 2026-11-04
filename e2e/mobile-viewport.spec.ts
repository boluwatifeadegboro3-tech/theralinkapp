import { test, expect, type Page } from '@playwright/test';
import { installSupabaseMocks, seedAuthSession, type TableRows } from './support/mockSupabase';

/**
 * Mobile-viewport verification pass (Phase 7) across representative
 * screens this roadmap's work changed this session. Runs only under the
 * "Mobile Chrome" project (see playwright.config.ts) -- a desktop layout
 * has nothing to say about these checks.
 *
 * Each route gets the same two checks a real mobile visitor would notice
 * immediately: the page doesn't force horizontal scrolling (a fixed-width
 * element escaping its container, a flex row that doesn't wrap), and it
 * doesn't land on the app's own error-boundary fallback because a mock
 * table shape it needed wasn't seeded.
 */

const CLIENT_USER = { id: 'e2e-mobile-client-1', email: 'mobile-client@example.com' };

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

const BASE_TABLES: TableRows = {
  profiles: [PROFILE_ROW],
  user_roles: [{ user_id: CLIENT_USER.id, role: 'user' }],
  user_preferences: [{ user_id: CLIENT_USER.id, language: 'en' }],
};

async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    return { scrollWidth: doc.scrollWidth, clientWidth: doc.clientWidth };
  });
  expect(
    overflow.scrollWidth,
    `document.documentElement.scrollWidth (${overflow.scrollWidth}) exceeds clientWidth (${overflow.clientWidth}) -- something is forcing horizontal scroll on mobile`,
  ).toBeLessThanOrEqual(overflow.clientWidth + 1);
}

async function expectNoErrorFallback(page: Page) {
  await expect(page.getByText('Something went wrong')).not.toBeVisible();
  await expect(page.getByText("This section couldn't load.")).not.toBeVisible();
}

const ROUTES = [
  '/dashboard',
  '/toolkit',
  '/library',
  '/progress',
  '/history',
  '/profile',
  '/check-in',
  '/circles',
  '/moments/anxious',
];

test.describe('Mobile viewport', () => {
  test.beforeEach(async ({ page }) => {
    await seedAuthSession(page, CLIENT_USER);
    await installSupabaseMocks(page, { user: CLIENT_USER, tables: BASE_TABLES });
  });

  for (const route of ROUTES) {
    test(`${route} has no horizontal overflow and doesn't error`, async ({ page }) => {
      await page.goto(route);
      // Not networkidle: a couple of these routes open a realtime channel
      // that retries continuously once its websocket is mocked-aborted,
      // which never goes network-idle. A fixed settle delay after load is
      // enough for layout/animation to finish without depending on that.
      await page.waitForLoadState('load');
      await page.waitForTimeout(800);

      await expectNoErrorFallback(page);
      await expectNoHorizontalOverflow(page);
    });
  }
});
