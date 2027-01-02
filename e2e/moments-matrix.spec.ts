import { test, expect, type Page } from '@playwright/test';
import { installSupabaseMocks, seedAuthSession } from './support/mockSupabase';
import { skipToReflection } from './support/moments';

/**
 * Phase 7 (task #196): "all 13 Moments in one run" -- one test per flow in a
 * single file, each driving the real flow (not a stubbed shortcut) to its
 * reflection screen and asserting the check_ins row that lands actually
 * carries that flow's own moment_type. Complements full-journey.spec.ts,
 * which drives exactly one flow (Panicky) through the rest of the app --
 * this file is the breadth pass across all 13, not a depth pass.
 *
 * Each flow is walked to its end with the same "Skip" a person in a hurry
 * would use (see support/moments.ts), so rewording a step does not break the
 * test, while losing the way through a Moment does.
 */

const CLIENT_USER = { id: 'e2e-moments-client', email: 'moments-client@example.com' };

const PROFILE_ROW = {
  id: CLIENT_USER.id,
  email: CLIENT_USER.email,
  nickname: 'Sam',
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

/** Resolves once the next POST to check_ins lands, with its parsed body. */
function captureNextCheckInInsert(page: Page): Promise<Record<string, unknown>> {
  return new Promise((resolve) => {
    void page.route('**/rest/v1/check_ins*', async (route) => {
      const request = route.request();
      if (request.method() === 'POST') {
        resolve(request.postDataJSON());
      }
      // Defer to mockSupabase's own route handler (registered first, so it
      // runs after this one falls back) -- never let this reach the network.
      await route.fallback();
    });
  });
}

interface FlowSpec {
  momentType: string;
  path: string;
}

const FLOWS: FlowSpec[] = [
  // "I'm spiralling" did the same job as worry, so its old address opens that.
  { momentType: 'anxious', path: '/moments/spiralling' },
  { momentType: 'overwhelmed', path: '/moments/overwhelmed' },
  { momentType: 'ground', path: '/moments/ground' },
  { momentType: 'faraway', path: '/moments/faraway' },
  { momentType: 'anger', path: '/moments/anger' },
  { momentType: 'grief', path: '/moments/grief' },
  // The route is hyphenated but the stored moment_type is underscored: a real,
  // pre-existing mismatch this test should not paper over.
  { momentType: 'cant_sleep', path: '/moments/cant-sleep' },
  { momentType: 'bad-dream', path: '/moments/bad-dream' },
  { momentType: 'no-reply', path: '/moments/no-reply' },
  { momentType: 'switch-off-work', path: '/moments/switch-off-work' },
  { momentType: 'about-to-snap', path: '/moments/about-to-snap' },
  { momentType: 'waiting-for-news', path: '/moments/waiting-for-news' },
  { momentType: 'numb', path: '/moments/numb' },
  { momentType: 'anxious', path: '/moments/anxious' },
  { momentType: 'low', path: '/moments/low' },
  { momentType: 'lonely', path: '/moments/lonely' },
  { momentType: 'panicky', path: '/moments/panicky' },
  { momentType: 'overthinking', path: '/moments/overthinking' },
];

test.describe('All 13 Moments save a check_ins row with the right moment_type', () => {
  for (const flow of FLOWS) {
    test(`${flow.path}`, async ({ page }) => {
      await seedAuthSession(page, CLIENT_USER);
      await installSupabaseMocks(page, {
        user: CLIENT_USER,
        tables: {
          profiles: [PROFILE_ROW],
          user_roles: [{ user_id: CLIENT_USER.id, role: 'user' }],
          user_preferences: [{ user_id: CLIENT_USER.id, language: 'en', ai_features_enabled: true }],
          check_ins: [],
          user_tool_entries: [],
        },
      });
      const checkInInsert = captureNextCheckInInsert(page);

      await page.goto(flow.path);
      await skipToReflection(page);
      await page.getByRole('button', { name: 'Worse', exact: true }).click();

      const row = await checkInInsert;
      expect(row).toMatchObject({
        user_id: CLIENT_USER.id,
        entry_type: 'moment',
        mode: 'moment',
        moment_type: flow.momentType,
        helped_response: 'worse',
      });
    });
  }
});
