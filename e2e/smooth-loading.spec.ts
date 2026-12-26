import { expect, test, type Page } from '@playwright/test';
import { installSupabaseMocks, seedAuthSession } from './support/mockSupabase';

const user = { id: 'smooth-user', email: 'smooth@example.com' };
const tables = {
  profiles: [{ id: user.id, nickname: 'Ada', onboarding_completed: true, client_tour_completed: true, therapist_tour_completed: true, onboarding_goals: ['anxiety'], created_at: '2026-01-01T00:00:00Z' }],
  user_roles: [{ user_id: user.id, role: 'user' }],
  // What the database fills in by itself when an account is made.
  user_preferences: [{ id: 'p1', user_id: user.id, language: 'en' }],
};

/** Notes, on every frame, whether something that should never flash is on screen. */
const watch = (page: Page) => page.addInitScript(() => {
  const w = window as unknown as { __seen: string[] };
  w.__seen = [];
  const look = () => {
    const loader = document.getElementById('theralink-loader');
    const covered = !!loader && Number(getComputedStyle(loader).opacity) > 0.6;
    const route = document.getElementById('route-content');
    if (!covered && route) {
      if (location.pathname === '/auth' && route.querySelector('button')) w.__seen.push('sign-in form');
      if (!route.innerText.trim() && !route.querySelector('[data-tl-splash="true"]')) w.__seen.push('blank');
      const title = document.getElementById('landing-title');
      if (title) w.__seen.push(title.innerText);
    }
    requestAnimationFrame(look);
  };
  requestAnimationFrame(look);
});
const seen = (page: Page) => page.evaluate(() => [...new Set((window as unknown as { __seen: string[] }).__seen)]);

test('coming back from Google goes straight to Home', async ({ page }) => {
  await installSupabaseMocks(page, { user, tables });
  // The gap this guards against is the wait for the account, so there has to be one.
  await page.route('**/rest/v1/profiles*', async (route) => { await new Promise((r) => setTimeout(r, 700)); await route.fallback(); });
  await watch(page);
  await page.addInitScript(() => {
    if (window.location.pathname === '/auth') sessionStorage.setItem('theralink_oauth_pending', String(Date.now()));
  });
  await seedAuthSession(page, user);
  await page.goto('/auth');
  await expect(page).toHaveURL(/dashboard/, { timeout: 30000 });
  await expect(page.getByRole('heading').first()).toBeVisible({ timeout: 30000 });
  expect(await seen(page)).not.toContain('sign-in form');
});

test('the screen never goes blank while the next one loads', async ({ page }) => {
  await installSupabaseMocks(page, { user, tables });
  await seedAuthSession(page, user);
  await page.goto('/guide');
  await expect(page.getByRole('heading').first()).toBeVisible({ timeout: 30000 });
  await page.route('**/pages/Contact*', async (route) => { await new Promise((r) => setTimeout(r, 1200)); await route.continue(); });
  await page.evaluate(() => {
    const w = window as unknown as { __blank: number };
    w.__blank = 0;
    const look = () => { if (!document.getElementById('route-content')?.innerText.trim()) w.__blank += 1; requestAnimationFrame(look); };
    requestAnimationFrame(look);
    window.dispatchEvent(new CustomEvent('theralink:navigate', { detail: '/contact' }));
  });
  await expect(page.getByTestId('next-page-line')).toBeAttached();
  await expect(page.getByTestId('next-page-line')).toHaveCount(0, { timeout: 30000 });
  expect(await page.evaluate(() => (window as unknown as { __blank: number }).__blank)).toBe(0);
});

test.describe('on a Japanese phone', () => {
  test.use({ locale: 'ja-JP' });

  test('the first words are Japanese', async ({ page }) => {
    await installSupabaseMocks(page);
    await watch(page);
    await page.goto('/');
    await expect(page.locator('#landing-title')).toContainText('\u5fc3\u306e\u5065\u5eb7', { timeout: 30000 });
    await page.waitForTimeout(500);
    expect((await seen(page)).join(' ')).not.toContain('Mental wellbeing');
  });

  test('signing in does not turn it into English', async ({ page }) => {
    await installSupabaseMocks(page, { user, tables });
    await seedAuthSession(page, user);
    await page.goto('/dashboard');
    await expect(page.getByRole('heading').first()).toBeVisible({ timeout: 30000 });
    await page.waitForTimeout(1500);
    expect(await page.evaluate(() => [document.documentElement.lang, localStorage.getItem('theralink_language')])).toEqual(['ja-JP', null]);
  });
});
