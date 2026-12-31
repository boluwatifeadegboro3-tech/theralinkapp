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
  app_pause_state: [{ key: 'pause_circles', enabled: false }],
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

/**
 * AGENTS.md: "Loading indicators are only SplashScreen (full page) or
 * BrandLoader (inline); a test fails if Loader2 or border spinners return."
 * That rule already has a static source-grep regression test
 * (src/lib/__tests__/brandLoading.test.ts) banning the literal strings
 * `Loader2` and `animate-spin rounded-full` from ever appearing in a .tsx
 * file. This is the runtime companion: once a route has actually rendered,
 * confirm neither banned pattern made it into the live DOM either.
 *
 * Both signals are reliable, not guessed:
 *  - lucide-react (see node_modules/lucide-react/dist/cjs/lucide-react.js)
 *    stamps every icon's rendered <svg> with `lucide-<kebab-name>`, so a
 *    Loader2 icon always carries the class `lucide-loader-2` if one is on
 *    the page.
 *  - BrandLoader (src/components/BrandLoader.tsx) is the one legitimate
 *    inline spinner; it strips `animate-spin` off whatever className it's
 *    given and always stamps `data-brand-loader="true"`, so matching
 *    `animate-spin` + `rounded-full` together while excluding that marker
 *    can't false-positive on the approved component.
 */
async function expectNoBannedLoader(page: Page) {
  const found = await page.evaluate(() => {
    const matches: string[] = [];
    document.querySelectorAll('svg.lucide-loader-2').forEach(() => {
      matches.push('lucide Loader2 icon');
    });
    document.querySelectorAll('[class]').forEach((el) => {
      if (el.hasAttribute('data-brand-loader')) return;
      const cls = el.getAttribute('class') ?? '';
      if (/\banimate-spin\b/.test(cls) && /\brounded-full\b/.test(cls)) {
        matches.push(`generic border-spinner element (class="${cls}")`);
      }
    });
    return matches;
  });
  expect(found, `banned loading indicator(s) found in rendered DOM: ${found.join(', ')}`).toEqual([]);
}

async function checkRoute(page: Page, route: string) {
  await page.goto(route);
  // Not networkidle: a couple of these routes open a realtime channel
  // that retries continuously once its websocket is mocked-aborted,
  // which never goes network-idle. A fixed settle delay after load is
  // enough for layout/animation to finish without depending on that.
  await page.waitForLoadState('load');
  await page.waitForTimeout(800);
  // A data-heavy screen (e.g. the therapist client workspace, which makes
  // close to a dozen sequential mocked round trips before it has anything
  // to show) can still be on the branded SplashScreen after that fixed
  // delay -- give it bounded extra time to clear rather than asserting
  // against a loading frame and flaking under load. SplashScreen always
  // stamps data-tl-splash="true" (src/components/SplashScreen.tsx).
  await page.locator('[data-tl-splash]').waitFor({ state: 'detached', timeout: 10_000 }).catch(() => undefined);

  await expectNoErrorFallback(page);
  await expectNoHorizontalOverflow(page);
  await expectNoBannedLoader(page);
}

const ROUTES = [
  '/dashboard',
  '/toolkit',
  '/library',
  '/progress',
  '/progress?tab=report',
  '/progress?tab=steady',
  '/progress?tab=more',
  '/history',
  '/profile',
  '/check-in',
  '/circles',
  '/moments/anxious',
];

// The other 12 Moments routes, plus the client-side screens a signed-in
// client reaches from the main nav/tabs that weren't yet covered above.
// All render for a plain 'user'-role client with just BASE_TABLES seeded
// (checked against each page's own supabase.from()/rpc() calls -- every
// one of these either reads nothing beyond profiles/user_roles/
// user_preferences, or degrades to an empty-state render on an unseeded
// table rather than erroring).
const CLIENT_EXTRA_ROUTES = [
  '/moments/anger',
  '/moments/cant-sleep',
  '/moments/faraway',
  '/moments/grief',
  '/moments/ground',
  '/moments/lonely',
  '/moments/low',
  '/moments/numb',
  '/moments/overthinking',
  '/moments/overwhelmed',
  '/moments/panicky',
  '/moments/spiralling',
  '/thera',
  '/journal/new',
  '/find-support',
  '/therapists',
  '/settings',
  '/settings/notifications',
  '/memory',
  '/focus/areas', // redirects to /profile/focus-areas
  '/saved',
  '/subscription',
  '/skill-library', // redirects to /toolkit?view=practise -- a distinct sub-view
  '/tools',
  '/tools/cold-reset',
  '/tools/tipp',
  '/tools/name-it',
  '/onboarding',
  // A resumed/prefilled check-in renders a visually different (review-style)
  // step than the blank flow /check-in already covers above, entirely from
  // URL params -- no extra table seeding needed.
  '/check-in?m=3&s=2&e=4&tags=anxious,tired',
];

test.describe('Mobile viewport', () => {
  test.beforeEach(async ({ page }) => {
    await seedAuthSession(page, CLIENT_USER);
    await installSupabaseMocks(page, { user: CLIENT_USER, tables: BASE_TABLES });
  });

  for (const route of [...ROUTES, ...CLIENT_EXTRA_ROUTES]) {
    test(`${route} has no horizontal overflow and doesn't error`, async ({ page }) => {
      await checkRoute(page, route);
    });
  }
});

const THERAPIST_USER = { id: 'e2e-mobile-therapist-1', email: 'mobile-therapist@example.com' };
const DEMO_CLIENT_ID = 'e2e-mobile-demo-client-1';

const THERAPIST_PROFILE_ROW = {
  id: THERAPIST_USER.id,
  email: THERAPIST_USER.email,
  nickname: 'Dr. Mobile',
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

test.describe('Mobile viewport -- therapist console', () => {
  test.beforeEach(async ({ page }) => {
    await seedAuthSession(page, THERAPIST_USER);
    await installSupabaseMocks(page, {
      user: THERAPIST_USER,
      tables: {
        profiles: [THERAPIST_PROFILE_ROW],
        user_roles: [{ user_id: THERAPIST_USER.id, role: 'therapist' }],
        user_preferences: [{ user_id: THERAPIST_USER.id, language: 'en' }],
        // The older address opens this client's page in the console.
        therapist_clients: [
          { id: 'e2e-mobile-tc-1', therapist_user_id: THERAPIST_USER.id, client_user_id: DEMO_CLIENT_ID, status: 'active' },
        ],
        // get_client_profile_for_therapist is an RPC (POST /rest/v1/rpc/...),
        // which installSupabaseMocks answers from this same table map.
        'rpc/get_client_profile_for_therapist': [
          {
            nickname: 'Avery',
            energy_level: null,
            intensity_level: null,
            timezone: 'America/New_York',
            support_goals: [],
            coping_patterns: [],
            country: 'US',
            life_experiences: [],
            custom_focus_areas: [],
            focus_areas_updated_at: null,
          },
        ],
      },
    });
  });

  for (const route of ['/therapist', `/therapist/client/${DEMO_CLIENT_ID}`]) {
    test(`${route} has no horizontal overflow and doesn't error`, async ({ page }) => {
      await checkRoute(page, route);
    });
  }
});

const ADMIN_USER = { id: 'e2e-mobile-admin-1', email: 'mobile-admin@example.com' };

const ADMIN_PROFILE_ROW = {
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

test.describe('Mobile viewport -- admin console', () => {
  test.beforeEach(async ({ page }) => {
    await seedAuthSession(page, ADMIN_USER);
    // Same table set admin-journey.spec.ts seeds for /admin -- the gate
    // itself only needs user_roles, but the dashboard's own data fetches
    // (risk flags, circles, tracks, etc.) land on the error boundary if
    // left unseeded instead of just rendering empty.
    await installSupabaseMocks(page, {
      user: ADMIN_USER,
      tables: {
        profiles: [ADMIN_PROFILE_ROW],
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

  test('/admin has no horizontal overflow and doesn\'t error', async ({ page }) => {
    await checkRoute(page, '/admin');
  });
});
