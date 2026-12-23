import { test, expect, type Page } from '@playwright/test';
import { installSupabaseMocks, seedAuthSession, type TableRows } from './support/mockSupabase';

/** When a change does not reach the database, the screen must go back to what is stored and say so. */

const REST = 'https://wkhdtaxhbsfuwvyofesz.supabase.co/rest/v1';
const now = new Date().toISOString();

async function open(page: Page, role: 'user' | 'therapist', route: string, table: string, tables: TableRows) {
  const user = { id: `e2e-unsaved-${role}`, email: `unsaved-${role}@example.com` };
  await seedAuthSession(page, user);
  await installSupabaseMocks(page, {
    user,
    tables: {
      profiles: [{
        id: user.id, email: user.email, nickname: 'Robin', eligibility_confirmed: true, onboarding_completed: true,
        onboarding_goals: ['anxiety'], country: 'GB', timezone: 'Europe/London', strikes_count: 0, created_at: now,
        therapist_how_i_work: 'x', welcome_message: 'x', first_session_expectations: 'x',
      }],
      user_roles: [{ user_id: user.id, role }],
      user_preferences: [{ user_id: user.id, language: 'en' }],
      ...tables,
    },
  });
  await page.route(`${REST}/${table}*`, (r) => ['GET', 'HEAD', 'OPTIONS'].includes(r.request().method())
    ? r.fallback()
    : r.fulfill({ status: 400, contentType: 'application/json', body: '{"message":"Simulated outage"}' }));
  await page.goto(route);
}

const notSaved = (page: Page) => page.getByText('That change was not saved. Please try again.', { exact: true }).first();

test('a memory that could not be forgotten stays on the list', async ({ page }) => {
  await open(page, 'user', '/memory', 'user_memory_facts', {
    user_memory_facts: [{
      id: 'fact-1', user_id: 'e2e-unsaved-user', kind: 'stressor', subject: 'Exam season', detail: 'Exam season feels heavy',
      confidence: 0.9, source_type: 'check_in', user_pinned: false, user_forgotten: false, mention_count: 2,
      first_seen_at: now, last_seen_at: now, related_fact_id: null, situation_id: null, created_at: now, updated_at: now,
    }],
  });
  await expect(page.getByText(/Exam season/).first()).toBeVisible({ timeout: 20000 });
  await page.getByRole('button', { name: /forget/i }).first().click();
  await page.getByRole('alertdialog').getByRole('button', { name: /forget/i }).click();
  await expect(notSaved(page)).toBeVisible();
  await expect(page.getByText(/Exam season/).first()).toBeVisible();
});

test('a free time that could not be removed stays on the list', async ({ page }) => {
  await open(page, 'therapist', '/therapist?view=profile&section=availability', 'therapist_availability_slots', {
    therapist_availability_slots: [{
      id: 'slot-1', therapist_id: 'e2e-unsaved-therapist', day_of_week: 1, start_time: '09:00:00', end_time: '10:00:00', is_active: true, created_at: now,
    }],
  });
  const skip = page.getByRole('button', { name: /skip tour/i });
  await page.addLocatorHandler(skip, async () => { await skip.click(); });
  const slot = page.getByText('09:00, 10:00');
  await expect(slot).toBeVisible({ timeout: 20000 });
  await page.getByRole('button', { name: /^remove/i }).first().click();
  await expect(notSaved(page)).toBeVisible();
  await expect(slot).toBeVisible();
});
