import { test, expect, type Page } from '@playwright/test';
import { installSupabaseMocks, seedAuthSession } from './support/mockSupabase';
import { skipToReflection } from './support/moments';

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

const SHARING_TABLES = {
  profiles: [PROFILE_ROW],
  user_roles: [{ user_id: CLIENT_USER.id, role: 'user' }],
  user_preferences: [{ user_id: CLIENT_USER.id, language: 'en' }],
  client_privacy_settings: [{ user_id: CLIENT_USER.id, share_check_ins: true, share_practices: true, share_moments: false }],
};

test.describe('What a therapist can see', () => {
  test('turning a kind of entry off sends exactly that choice and leaves the others alone', async ({ page }) => {
    await seedAuthSession(page, CLIENT_USER);
    await installSupabaseMocks(page, { user: CLIENT_USER, tables: SHARING_TABLES });
    const sent: unknown[] = [];
    await page.route(`${SUPABASE_URL}/rest/v1/rpc/set_client_privacy`, async (route) => {
      sent.push(route.request().postDataJSON());
      await route.fulfill({ status: 204, body: '' });
    });

    await page.goto('/settings/privacy');
    const checkIns = page.getByRole('switch', { name: /check-ins/i });
    await expect(checkIns).toBeChecked({ timeout: 15000 });
    await expect(page.getByRole('switch', { name: /saved moments/i })).not.toBeChecked();

    await checkIns.click();
    await expect(checkIns).not.toBeChecked();
    await expect(page.getByRole('switch', { name: /writing and practices/i })).toBeChecked();
    expect(sent).toEqual([{ p_kind: 'check_ins', p_share: false }]);
  });

  test('a choice that did not save goes back and says so', async ({ page }) => {
    await seedAuthSession(page, CLIENT_USER);
    await installSupabaseMocks(page, { user: CLIENT_USER, tables: SHARING_TABLES });
    await page.route(`${SUPABASE_URL}/rest/v1/rpc/set_client_privacy`, (route) =>
      route.fulfill({ status: 500, contentType: 'application/json', body: '{"message":"Simulated database outage"}' }));

    await page.goto('/settings/privacy');
    const checkIns = page.getByRole('switch', { name: /check-ins/i });
    await expect(checkIns).toBeChecked({ timeout: 15000 });
    await checkIns.click();
    await expect(page.getByText("That didn't save. Please try again.", { exact: true })).toBeVisible();
    await expect(checkIns).toBeChecked();
  });

  test('choices that could not load are never shown as if everything were shared', async ({ page }) => {
    await seedAuthSession(page, CLIENT_USER);
    await installSupabaseMocks(page, { user: CLIENT_USER, tables: SHARING_TABLES });
    let down = true;
    await page.route(`${SUPABASE_URL}/rest/v1/client_privacy_settings*`, (route) =>
      (down ? route.fulfill({ status: 400, contentType: 'application/json', body: '{"message":"Simulated database outage"}' }) : route.fallback()));

    await page.goto('/settings/privacy');
    await expect(page.getByText(/privacy choices didn't load/i)).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole('switch')).toHaveCount(0);

    down = false;
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(page.getByRole('switch', { name: /saved moments/i })).not.toBeChecked();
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
    await expect(page.getByText("Couldn't save that setting", { exact: true })).toBeVisible({ timeout: 10000 });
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

    await page.goto('/moments/spiralling');
    await skipToReflection(page);

    const worseButton = page.getByRole('button', { name: 'Worse', exact: true });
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
