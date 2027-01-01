import { test, expect } from '@playwright/test';
import { installSupabaseMocks, seedAuthSession } from './support/mockSupabase';
import { skipToReflection } from './support/moments';

/**
 * The single continuous journey the master plan's Phase 7 asks for,
 * verified end to end in one real browser session rather than in
 * isolated per-feature pieces:
 *
 *   write in a Moment -> feeling worse points at human help -> revisit it in
 *   History -> the matching Toolkit exercise and Library guide open ->
 *   Progress shows the same words -> privacy choices are one screen away.
 *
 * Every write here lands in the stateful mock table store (see
 * mockSupabase.ts) and is read back by the very next step -- this is
 * what makes it one journey rather than N independent page loads.
 */

const CLIENT_USER = { id: 'e2e-journey-client', email: 'journey-client@example.com' };

const PROFILE_ROW = {
  id: CLIENT_USER.id,
  email: CLIENT_USER.email,
  nickname: 'Riley',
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

const TRIGGER_TEXT = "I can't stop thinking about it, going over it again and again";

test.describe('Full connected journey', () => {
  test('Moment -> History -> Toolkit -> Library -> Progress -> privacy', async ({ page }) => {
    // About a dozen page loads in one test: each step keeps its own limit.
    test.setTimeout(90_000);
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
        }],
        check_ins: [],
        user_tool_entries: [],
        user_module_bookmarks: [],
        user_library_guide_state: [],
      },
    });

    // --- 1. Record a Moment, writing in it ----------------------------
    await page.goto('/moments/anxious');
    await page.getByRole('textbox', { name: /worried will happen/i }).fill(TRIGGER_TEXT);
    await page.getByRole('button', { name: 'Done, next' }).click();
    await skipToReflection(page);
    await page.getByRole('button', { name: 'Worse', exact: true }).click();

    // Someone who feels worse is pointed at people, not at another exercise.
    await expect(page.getByRole('link', { name: /choose support/i })).toHaveAttribute('href', '/get-help');

    // --- 2. Revisit it in History -------------------------------------
    await page.goto('/history?tab=moments');
    await expect(page.getByText(TRIGGER_TEXT)).toBeVisible({ timeout: 15000 });

    // --- 3. Toolkit: the matching exercise opens ----------------------
    await page.goto('/toolkit');
    await page.getByRole('button', { name: /stuck in a thought/i }).click();
    await expect(page.getByRole('button', { name: /thought challenge/i }).first()).toBeVisible({ timeout: 15000 });

    // --- 4. Library: the matching guide opens, save it ----------------
    await page.goto('/library/thinking-traps');
    await expect(page.getByRole('heading', { name: 'Thinking traps and how to step out of them' })).toBeVisible({ timeout: 15000 });
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByRole('button', { name: 'Saved' })).toBeVisible();

    // A second, independent read of the same write: reopening shows it saved.
    await page.goto('/library');
    await page.goto('/library/thinking-traps');
    await expect(page.getByRole('button', { name: 'Saved' })).toBeVisible({ timeout: 15000 });

    // --- 5. Progress shows what was actually written ------------------
    await page.goto('/progress');
    await page.getByRole('main').getByRole('listitem').getByRole('button').last().click();
    await expect(page.getByRole('link', { name: /^Open it: / }).first()).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(TRIGGER_TEXT)).toBeVisible({ timeout: 15000 });

    // --- 6. Sharing stays under the person's own control --------------
    await page.goto('/settings/privacy');
    await expect(page.getByRole('switch', { name: /writing and practices/i })).toBeVisible({ timeout: 15000 });
  });
});
