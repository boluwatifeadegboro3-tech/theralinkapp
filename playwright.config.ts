import { defineConfig, devices } from '@playwright/test';

/**
 * Real-browser E2E journeys (THERALINK_MASTER_ROADMAP.md Phase 7).
 *
 * Runs against the actual Vite dev server in a real Chromium instance --
 * genuinely different coverage from the Vitest component-level smoke
 * tests, which never render inside a browser or exercise real routing,
 * script loading, or focus management.
 *
 * The app's .env points VITE_SUPABASE_URL at a real cloud project. These
 * specs never let a real request reach it: every spec installs network
 * mocks (see e2e/support/mockSupabase.ts) before navigating, so nothing
 * here can read or write real client data.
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
    launchOptions: {
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome',
    },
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
