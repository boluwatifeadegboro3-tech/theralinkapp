import { test, expect, type Page } from '@playwright/test';
import { installSupabaseMocks, seedAuthSession } from './support/mockSupabase';

/**
 * Task #196: revoked-permission cascades, duplicate/interrupted submissions,
 * and DB-failure handling with rollback -- the parts of "broaden the E2E
 * matrix" that are about resilience rather than breadth of coverage.
 */

const SUPABASE_URL = 'https://wkhdtaxhbsfuwvyofesz.supabase.co';
const CLIENT_USER = { id: 'e2e-resilience-client', email: 'resilience-client@example.com' };

const PROFILE_ROW = {
  id: CLIENT_USER.id,
  email: CLIENT_USER.email,
  nickname: 'Robin',
  eligibility_confirmed: true,
  onboarding_completed: true,
  onboarding_goals: ['anxiety'],
  country: 'US',
  timezone: 'America/New_York',
  strikes_count: 0,
  created_at: new Date().toISOString(),
  referral_code: null,
  organization_id: null,
};

test.describe('Revoked-permission cascade', () => {
  test('turning off therapist sharing immediately disables and unchecks toolkit sharing, which rides inside it', async ({ page }) => {
    await seedAuthSession(page, CLIENT_USER);
    await installSupabaseMocks(page, {
      user: CLIENT_USER,
      tables: {
        profiles: [PROFILE_ROW],
        user_roles: [{ user_id: CLIENT_USER.id, role: 'user' }],
        user_preferences: [{
          user_id: CLIENT_USER.id,
          language: 'en',
          ai_features_enabled: true,
          ai_therapist_sharing_enabled: true,
          // Already on, so the cascade is actually observable -- toggling
          // this off on a value that was already false would prove nothing.
          ai_toolkit_sharing_enabled: true,
        }],
      },
    });

    await page.goto('/settings');
    await page.getByRole('button', { name: /privacy.*data/i }).click();

    const therapistSharingToggle = page.getByRole('switch', { name: /share summaries with my therapist/i });
    const toolkitSharingToggle = page.getByRole('switch', { name: /toolkit/i });
    await expect(therapistSharingToggle).toBeChecked();
    await expect(toolkitSharingToggle).toBeEnabled();
    await expect(toolkitSharingToggle).toBeChecked();

    await therapistSharingToggle.click();
    await expect(therapistSharingToggle).not.toBeChecked();

    // Real client-side business rule (AiConsentSettings.tsx): toolkit sharing
    // is meaningless without the broader consent it rides inside of. It must
    // read as off (disabled control, unchecked) the moment the parent
    // permission is revoked -- not just on the next full page load.
    await expect(toolkitSharingToggle).toBeDisabled();
    await expect(toolkitSharingToggle).not.toBeChecked();
  });
});

test.describe('DB write failure and rollback', () => {
  test('a failed settings write rolls the toggle back and surfaces an error toast, instead of looking like it took effect', async ({ page }) => {
    await seedAuthSession(page, CLIENT_USER);
    await installSupabaseMocks(page, {
      user: CLIENT_USER,
      tables: {
        profiles: [PROFILE_ROW],
        user_roles: [{ user_id: CLIENT_USER.id, role: 'user' }],
        user_preferences: [{
          user_id: CLIENT_USER.id,
          language: 'en',
          ai_features_enabled: true,
          ai_therapist_sharing_enabled: true,
          ai_toolkit_sharing_enabled: false,
        }],
      },
    });
    // Force the write this toggle makes (an upsert onto user_preferences)
    // to fail, the way a real constraint violation or a dropped connection
    // would. Registered after installSupabaseMocks so it runs first.
    await page.route(`${SUPABASE_URL}/rest/v1/user_preferences*`, async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ message: 'Simulated database outage' }) });
        return;
      }
      await route.fallback();
    });

    await page.goto('/settings');
    await page.getByRole('button', { name: /privacy.*data/i }).click();

    const therapistSharingToggle = page.getByRole('switch', { name: /share summaries with my therapist/i });
    await expect(therapistSharingToggle).toBeChecked();

    await therapistSharingToggle.click();

    // A failed write on a control that governs what's shared with a
    // therapist must never look like it took effect -- optimistic UI is
    // only acceptable when it actually rolls back on failure.
    await expect(page.getByText("Couldn't save that setting")).toBeVisible({ timeout: 10000 });
    await expect(therapistSharingToggle).toBeChecked();
  });
});

test.describe('Duplicate / interrupted submissions', () => {
  test('rapidly double-clicking a Moment reflection response saves exactly one check_ins row, not two', async ({ page }) => {
    await seedAuthSession(page, CLIENT_USER);
    await installSupabaseMocks(page, {
      user: CLIENT_USER,
      tables: {
        profiles: [PROFILE_ROW],
        user_roles: [{ user_id: CLIENT_USER.id, role: 'user' }],
        user_preferences: [{ user_id: CLIENT_USER.id, language: 'en', ai_features_enabled: true }],
        check_ins: [],
      },
    });

    const checkInInserts: Record<string, unknown>[] = [];
    await page.route(`${SUPABASE_URL}/rest/v1/check_ins*`, async (route) => {
      const request = route.request();
      if (request.method() === 'POST') checkInInserts.push(request.postDataJSON());
      await route.fallback();
    });

    await page.goto('/moments/spiralling?reflect=1');
    await expect(page.getByText(/how are you now\??/i)).toBeVisible({ timeout: 15000 });
    await page.getByPlaceholder(/what might have triggered this/i).fill('too many tabs open at once');

    const worseButton = page.getByRole('button', { name: 'worse', exact: true });
    await expect(worseButton).toBeVisible();
    // Two clicks fired without waiting on each other, `force: true` so a
    // disabled attribute from the first click's re-render can't stop
    // Playwright from still dispatching the second -- this is the actual
    // race a fast double-tap produces, not just "the button was disabled."
    await Promise.all([
      worseButton.click({ force: true }),
      worseButton.click({ force: true }),
    ]);

    // Give both in-flight requests time to land before counting.
    await page.waitForTimeout(1000);
    expect(checkInInserts).toHaveLength(1);
    expect(checkInInserts[0]).toMatchObject({ moment_type: 'spiralling', helped_response: 'worse' });
  });
});
