import { expect, test } from '@playwright/test';
import { installSupabaseMocks, seedAuthSession } from './support/mockSupabase';
import { skipToReflection } from './support/moments';

test('someone without an account tries a Moment and chooses what happens next', async ({ page }) => {
  await installSupabaseMocks(page);
  await page.goto('/');
  await page.getByRole('link', { name: 'Try it now, no account' }).click();
  await page.getByRole('link', { name: 'Panicky' }).click();
  await skipToReflection(page);
  await page.getByRole('button', { name: 'Better' }).click();
  // Every step was skipped, so it is not called finished.
  await expect(page.getByText('You got through that one.')).toHaveCount(0);
  await page.getByRole('link', { name: 'Try another' }).click();
  await expect(page).toHaveURL(/\/try$/);

  // Feeling worse: more help with an account, and urgent help always on the screen.
  await page.getByRole('link', { name: 'Angry' }).click();
  await skipToReflection(page);
  await page.getByRole('button', { name: 'Worse' }).click();
  await expect(page.getByRole('link', { name: 'Sign up free' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'In crisis. Get help now' })).toHaveAttribute('href', '/get-help');
  await page.getByRole('link', { name: 'Try another' }).click();

  await page.getByRole('link', { name: 'Low', exact: true }).click();
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(page).toHaveURL(/\/try$/);
});

test('"Something else" opens photos of more feelings, and Back keeps the place', async ({ page }) => {
  await installSupabaseMocks(page);
  await page.goto('/try');
  await page.getByRole('button', { name: 'Something else' }).click();
  await page.getByRole('link', { name: 'I feel heavy' }).click();
  await expect(page).toHaveURL(/\/try\?feel=heavy$/);
  await page.getByRole('link', { name: 'I feel numb' }).click();
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(page).toHaveURL(/\/try\?feel=heavy$/);
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(page).toHaveURL(/\/try$/);
  await page.getByRole('link', { name: 'Create my free account' }).click();
  await expect(page).toHaveURL(/\/onboarding/);
});

test('a Moment kept before signing up is saved once Home opens', async ({ page }) => {
  const user = { id: 'kept-user', email: 'kept@example.com' };
  await installSupabaseMocks(page, { user, tables: {
    profiles: [{ id: user.id, nickname: 'Ada', onboarding_completed: true, client_tour_completed: true, therapist_tour_completed: true, onboarding_goals: ['anxiety'], created_at: '2026-01-01T00:00:00Z' }],
    user_roles: [{ user_id: user.id, role: 'user' }],
  } });
  await seedAuthSession(page, user);
  await page.addInitScript(() => {
    if (sessionStorage.getItem('kept-once')) return;
    sessionStorage.setItem('kept-once', '1');
    localStorage.setItem('theralink_draft_moment_guest', JSON.stringify({ momentId: 'panicky', text: 'What I did: cool water', helped: 'better', savedAt: Date.now() }));
  });
  const saved = page.waitForRequest((r) => r.method() === 'POST' && r.url().includes('/rest/v1/check_ins') && (r.postData() ?? '').includes('cool water'));
  await page.goto('/dashboard');
  await saved;
  await expect.poll(() => page.evaluate(() => localStorage.getItem('theralink_draft_moment_guest'))).toBeNull();
});

test('the first step at sign-up opens without an account and comes back with the answers still there', async ({ page }) => {
  await installSupabaseMocks(page);
  await page.goto('/onboarding');
  await page.getByPlaceholder('e.g. Alex').fill('Ada');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Not yet' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: "My mind feels busy and won't switch off" }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toHaveText('A few words are enough.');
  await page.getByRole('textbox').fill('I lie awake thinking about work');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: 'Ada, here is your first step' })).toBeVisible();
  await page.getByRole('link', { name: 'Try it now' }).click();
  await expect(page).toHaveURL(/\/moments\/overthinking/);
  await skipToReflection(page);
  await page.getByRole('button', { name: 'Better' }).click();
  await page.getByRole('link', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: 'Ada, here is your first step' })).toBeVisible();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: '18 or over' }).click();
  await page.getByRole('checkbox', { name: /not a crisis service/ }).click();
  await page.getByRole('button', { name: 'Create my account' }).click();
  await expect(page).toHaveURL(/\/auth\?mode=signup/);
});
