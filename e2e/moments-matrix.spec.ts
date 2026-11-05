import { test, expect, type Page } from '@playwright/test';
import { installSupabaseMocks, seedAuthSession } from './support/mockSupabase';

/**
 * Phase 7 (task #196): "all 13 Moments in one run" -- one test per flow in a
 * single file, each driving the real flow (not a stubbed shortcut) to its
 * reflection screen and asserting the check_ins row that lands actually
 * carries that flow's own moment_type. Complements full-journey.spec.ts,
 * which drives exactly one flow (Panicky) through the rest of the app --
 * this file is the breadth pass across all 13, not a depth pass.
 *
 * Several flows ship their own fast path back to the reflection screen for
 * a returning user (`?reflect=1`, or a "leave it here"/"skip this step"
 * link) -- those are used here instead of re-driving every intermediate
 * step, the same choice the existing Vitest smoke test
 * (src/pages/moments/__tests__/MomentsFlows.smoke.test.tsx) already makes
 * for Panicky/Anxious. Every one of the 13 renders the shared
 * <MomentReflection momentId="..."> for its own reflection step -- none
 * skip it -- so the generic tail (fill a trigger phrase, pick "worse",
 * assert the check_ins insert) is identical across all of them.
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
  /** Steps to reach the "How are you now?" reflection screen. Empty when
   * the route's own `?reflect=1`/equivalent query shortcut lands there directly. */
  steps?: (page: Page) => Promise<void>;
}

const FLOWS: FlowSpec[] = [
  { momentType: 'spiralling', path: '/moments/spiralling?reflect=1' },
  {
    momentType: 'overwhelmed', path: '/moments/overwhelmed',
    steps: async (page) => {
      await page.getByRole('button', { name: /skip ahead/i }).click();
      await page.getByRole('button', { name: /leave it here and be done/i }).click();
    },
  },
  {
    momentType: 'ground', path: '/moments/ground',
    steps: async (page) => {
      for (let i = 0; i < 5; i++) {
        await page.getByRole('button', { name: /tap when ready/i }).click();
      }
    },
  },
  {
    momentType: 'faraway', path: '/moments/faraway',
    steps: async (page) => {
      for (let i = 0; i < 3; i++) {
        await page.getByRole('button', { name: /skip this step/i }).click();
      }
    },
  },
  {
    // Only the first two of Anger's 3 steps offer "Skip this step" -- the
    // final naming step ends with "I'm done" instead.
    momentType: 'anger', path: '/moments/anger',
    steps: async (page) => {
      await page.getByRole('button', { name: /skip this step/i }).click();
      await page.getByRole('button', { name: /skip this step/i }).click();
      await page.getByRole('button', { name: /i'm done/i }).click();
    },
  },
  {
    momentType: 'grief', path: '/moments/grief',
    steps: async (page) => {
      await page.getByRole('button', { name: /how am i feeling now/i }).click();
    },
  },
  {
    // The route is hyphenated (cant-sleep) but the stored moment_type is
    // underscored (cant_sleep) -- a real, pre-existing naming mismatch
    // between the URL slug and MomentReflection's momentId, not something
    // this test should paper over.
    momentType: 'cant_sleep', path: '/moments/cant-sleep',
    steps: async (page) => {
      await page.getByRole('button', { name: /that's enough/i }).first().click();
      await page.getByRole('button', { name: /leave it here for the night/i }).click();
      await page.getByRole('button', { name: /that's enough/i }).first().click();
    },
  },
  { momentType: 'numb', path: '/moments/numb?reflect=1' },
  {
    momentType: 'anxious', path: '/moments/anxious',
    steps: async (page) => {
      await page.getByPlaceholder("I'm anxious about…").fill('a work deadline');
      await page.getByRole('button', { name: 'Next' }).click();
      await page.getByRole('button', { name: /happening right now/i }).click();
      await page.getByRole('button', { name: /that's enough/i }).click();
    },
  },
  { momentType: 'low', path: '/moments/low?reflect=1' },
  {
    momentType: 'lonely', path: '/moments/lonely',
    steps: async (page) => {
      await page.getByRole('button', { name: /that's enough for now/i }).click();
    },
  },
  {
    momentType: 'panicky', path: '/moments/panicky',
    steps: async (page) => {
      await page.getByRole('button', { name: 'Done — next' }).click();
      await page.getByRole('button', { name: 'Done — next' }).click();
      await page.getByRole('button', { name: /wave is passing/i }).click();
    },
  },
  { momentType: 'overthinking', path: '/moments/overthinking?reflect=1' },
];

test.describe('All 13 Moments save a check_ins row with the right moment_type', () => {
  for (const flow of FLOWS) {
    test(`${flow.momentType}`, async ({ page }) => {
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

      // Heading level varies by flow (some use a plain styled <p> for the
      // title, not an <h1>) -- the one state every flow shares is eventually
      // reaching its own reflection screen, asserted below.
      await page.goto(flow.path);

      if (flow.steps) await flow.steps(page);

      await expect(page.getByText(/how are you now\??/i)).toBeVisible({ timeout: 15000 });
      await page.getByPlaceholder(/what might have triggered this/i).fill('a long day');
      await page.getByRole('button', { name: 'worse', exact: true }).click();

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
