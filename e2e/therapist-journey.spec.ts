import { test, expect } from '@playwright/test';
import { installSupabaseMocks, seedAuthSession } from './support/mockSupabase';

const THERAPIST_USER = { id: 'e2e-therapist-1', email: 'therapist@example.com' };

const PROFILE_ROW = {
  id: THERAPIST_USER.id,
  email: THERAPIST_USER.email,
  nickname: 'Dr. Rivera',
  eligibility_confirmed: true,
  onboarding_completed: true,
  onboarding_goals: [],
  country: 'US',
  timezone: 'America/New_York',
  strikes_count: 0,
  created_at: new Date().toISOString(),
  referral_code: null,
  organization_id: null,
};

test.describe('Therapist journey', () => {
  test.beforeEach(async ({ page }) => {
    await seedAuthSession(page, THERAPIST_USER);
    await installSupabaseMocks(page, {
      user: THERAPIST_USER,
      tables: {
        profiles: [PROFILE_ROW],
        user_roles: [{ user_id: THERAPIST_USER.id, role: 'therapist' }],
        user_preferences: [{ user_id: THERAPIST_USER.id, language: 'en' }],
      },
    });
  });

  test('approved therapist reaches the console and opens the Clients section', async ({ page }) => {
    await page.goto('/therapist');

    // RequireTherapist let us straight through (role === 'therapist'),
    // no bounce to /therapist-pending or /auth.
    await expect(page).toHaveURL(/\/therapist$/);
    await expect(page.getByRole('main').getByRole('heading', { level: 2 })).toContainText(
      /add your first client/i,
      { timeout: 15000 },
    );

    // A first-run product tour overlays the console; skip it so it doesn't
    // intercept the nav clicks below, the same way a real therapist would.
    const skipTour = page.getByRole('button', { name: /skip tour/i });
    if (await skipTour.isVisible().catch(() => false)) {
      await skipTour.click();
    }

    // Desktop shows "Clients" directly in the sidebar; mobile's bottom nav
    // only keeps 4 primary tabs visible and tucks Clients behind "More".
    const clientsNav = page.getByRole('button', { name: /clients/i });
    if (!(await clientsNav.isVisible().catch(() => false))) {
      await page.getByRole('menuitem', { name: /more/i }).click();
    }
    await expect(clientsNav).toBeVisible();
    await clientsNav.click();

    // Real client-side navigation into the Clients section, not a dead
    // link: the console's own banner retitles itself, and the empty-state
    // invite workflow for a therapist with no connected clients renders.
    await expect(page.getByRole('banner').getByText('Clients', { exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: /your client workspace/i })).toBeVisible();
  });
});
