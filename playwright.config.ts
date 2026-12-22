import fs from 'fs';
import { defineConfig, devices } from '@playwright/test';

// Cloud sessions ship a browser at this path; everywhere else (CI, a laptop)
// Playwright uses the one "playwright install chromium" downloaded.
const PREINSTALLED = '/opt/pw-browsers/chromium';
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_PATH || (fs.existsSync(PREINSTALLED) ? PREINSTALLED : undefined);

// Backstop for anything a spec's mocks miss (page.route does not see
// websockets, and smoke.spec.ts installs no mocks): the browser itself cannot
// find the live project. Mocked requests are answered before this applies.
const NO_LIVE_DATABASE = [
  '--host-resolver-rules=MAP *.supabase.co ~NOTFOUND',
  // A proxy would look the address up itself, past the rule above.
  '--no-proxy-server',
];

/**
 * Real-browser E2E journeys (THERALINK_MASTER_ROADMAP.md Phase 7).
 *
 * Runs against the actual Vite dev server in a real Chromium instance --
 * genuinely different coverage from the Vitest component-level smoke
 * tests, which never render inside a browser or exercise real routing,
 * script loading, or focus management.
 *
 * The app's .env points VITE_SUPABASE_URL at a real cloud project. These
 * specs never let a real request reach it: specs install network mocks (see
 * e2e/support/mockSupabase.ts) before navigating, and NO_LIVE_DATABASE above
 * blocks the rest, so nothing here can read or write real client data.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:8080',
    trace: 'retain-on-failure',
    launchOptions: { executablePath, args: NO_LIVE_DATABASE },
  },
  projects: [
    // The three real journeys (client/therapist/admin) run under both
    // projects, so they're exercised at mobile width too, not just desktop.
    // mobile-viewport.spec.ts is mobile-only -- it has nothing to say about
    // a desktop layout, so the desktop project skips it.
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, testIgnore: /mobile-viewport\.spec\.ts/ },
    { name: 'Mobile Chrome', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    // --host 127.0.0.1: this sandbox's network stack has no IPv6 support,
    // and Vite's default host binds "::" (all interfaces, IPv6 first).
    command: 'npm run dev -- --host 127.0.0.1',
    url: 'http://127.0.0.1:8080',
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
