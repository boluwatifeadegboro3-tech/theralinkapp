import { test, expect, type Page } from '@playwright/test';
import { installSupabaseMocks, seedAuthSession, type TableRows } from './support/mockSupabase';

/** The console's menus must ask before a page with unsaved words is left. */

const now = new Date().toISOString();
const THERAPIST = 'e2e-words-therapist';

const CASELOAD: TableRows = {
  therapist_clients: [{
    id: 'connection-1', therapist_user_id: THERAPIST, client_user_id: 'client-1', external_client_id: null,
    status: 'active', connected_at: now, invited_at: now, is_demo: false, is_locked_by_billing: false,
    settings: { invited_by_client: true },
  }],
  therapist_client_private_details: [{
    therapist_client_id: 'connection-1',
    details: { custom_label: 'Sam from Tuesdays', milestones: ['Slept through the night', 'Called a friend'], observations: 'Private words' },
  }],
};

async function open(page: Page, route: string, tables: TableRows = {}) {
  const user = { id: THERAPIST, email: 'words@example.com' };
  await seedAuthSession(page, user);
  await installSupabaseMocks(page, {
    user,
    tables: {
      profiles: [{
        id: user.id, email: user.email, nickname: 'Robin', eligibility_confirmed: true, onboarding_completed: true,
        country: 'GB', timezone: 'Europe/London', strikes_count: 0, created_at: now, short_bio: 'Saved words',
        therapist_how_i_work: 'x', welcome_message: 'x', first_session_expectations: 'x',
      }],
      user_roles: [{ user_id: user.id, role: 'therapist' }],
      user_preferences: [{ user_id: user.id, language: 'en' }],
      ...tables,
    },
  });
  const skip = page.getByRole('button', { name: /skip tour/i });
  await page.addLocatorHandler(skip, async () => { await skip.click(); });
  await page.goto(route);
}

/** The side menu on computers, the bottom bar on phones. */
const menu = (page: Page, words: string) =>
  page.getByRole('button', { name: new RegExp(`^(${words})`) }).or(page.getByRole('menuitem', { name: new RegExp(`^Navigate to (${words})`) })).locator('visible=true').first();

async function menuAsksFirst(page: Page, box: ReturnType<Page['getByLabel']>) {
  await expect(box).toBeVisible({ timeout: 20000 });
  await box.fill('Half a thought');
  // The phone's bottom bar steps aside while someone types.
  await box.blur();
  const messages = menu(page, 'Messages');
  await messages.click();
  await page.getByRole('button', { name: 'Keep editing' }).click();
  await expect(box).toHaveValue('Half a thought');
  await messages.click();
  await page.getByRole('button', { name: 'Discard and leave' }).click();
  await expect(box).toHaveCount(0);
  await expect(page).toHaveURL(/view=messages/);
  // Home has a bare address, and must still open from another section.
  await menu(page, 'Home|Dashboard').click();
  await expect(page).toHaveURL(/\/therapist$/);
  await expect(page.getByRole('heading', { name: /Robin/ }).first()).toBeVisible();
}

test('a client note', async ({ page }) => {
  await open(page, '/therapist?tab=workspace&client=client-1&wtab=clinical', CASELOAD);
  await menuAsksFirst(page, page.getByRole('textbox', { name: 'What you talked about' }));
});

test('a part of the profile', async ({ page }) => {
  await open(page, '/therapist?view=profile&section=identity', CASELOAD);
  await menuAsksFirst(page, page.getByLabel('Short bio'));
});

test('Back from the brief stays back, however it was opened', async ({ page }) => {
  await open(page, '/therapist', CASELOAD);
  await expect(menu(page, 'Messages')).toBeVisible({ timeout: 20000 });
  await page.evaluate(() => { history.pushState({}, '', '/therapist?tab=sessionPrep&client=client-1'); dispatchEvent(new PopStateEvent('popstate')); });
  await expect(page).toHaveURL(/wtab=brief/, { timeout: 20000 });
  await expect(page).not.toHaveURL(/tab=sessionPrep/);
  await page.getByRole('button', { name: 'Back', exact: true }).locator('visible=true').first().click();
  await expect(page).toHaveURL(/wtab=prep/);
  // It used to open the brief again straight away.
  await page.waitForTimeout(800);
  await expect(page).toHaveURL(/wtab=prep/);
});
