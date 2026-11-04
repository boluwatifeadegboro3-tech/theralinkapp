import { test, expect } from '@playwright/test';
import { installSupabaseMocks, seedAuthSession } from './support/mockSupabase';

const ADMIN_USER = { id: 'e2e-admin-1', email: 'admin@example.com' };

const PROFILE_ROW = {
  id: ADMIN_USER.id,
  email: ADMIN_USER.email,
  nickname: 'Admin',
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

test.describe('Admin journey', () => {
  test.beforeEach(async ({ page }) => {
    await seedAuthSession(page, ADMIN_USER);
    await installSupabaseMocks(page, {
      user: ADMIN_USER,
      tables: {
        profiles: [PROFILE_ROW],
        user_roles: [{ user_id: ADMIN_USER.id, role: 'admin' }],
        user_preferences: [{ user_id: ADMIN_USER.id, language: 'en' }],
        risk_flags: [],
        agenda_templates: [],
        circles: [],
        tracks: [],
        moderator_track_assignments: [],
        user_feature_grants: [],
        check_ins: [],
        circle_members: [],
      },
    });
  });

  test('admin reaches the console without being bounced out', async ({ page }) => {
    await page.goto('/admin');

    // Admin.tsx's own gate (userRole !== 'admin') would navigate() this
    // away from /admin the moment auth resolves if the role mock didn't
    // take -- staying here is the real signal the gate passed.
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible({ timeout: 15000 });
  });
});
