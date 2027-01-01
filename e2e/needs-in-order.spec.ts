import { test, expect, type Page } from '@playwright/test';
import { installSupabaseMocks, seedAuthSession } from './support/mockSupabase';

const user = { id: 'e2e-needs-1', email: 'needs@example.com' };

async function open(page: Page, route: string) {
  await seedAuthSession(page, user);
  await installSupabaseMocks(page, {
    user,
    tables: {
      profiles: [{ id: user.id, email: user.email, nickname: 'Robin', eligibility_confirmed: true, onboarding_completed: true, onboarding_goals: ['anxiety'], life_experiences: ['feel_lonely'], country: 'GB', timezone: 'Europe/London', strikes_count: 0, created_at: new Date().toISOString() }],
      user_roles: [{ user_id: user.id, role: 'user' }],
      user_preferences: [{ user_id: user.id, language: 'en' }],
    },
  });
  await page.goto(route);
}
const shot = async (page: Page, name: string) => {
  if (!process.env.PICS) return;
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${process.env.PICS}/${test.info().project.name.replace(/\W/g, '')}-${name}.png` });
};

test.use({ contextOptions: { reducedMotion: 'reduce' } });

test('each thing leads to the next, and how they feel is asked once, after the last', async ({ page }) => {
  await page.clock.install();
  await open(page, '/toolkit/needs');
  for (const need of ['To calm down', 'To let something out', 'To say something difficult']) await page.getByText(need, { exact: true }).click({ timeout: 20000 });
  await page.getByRole('button', { name: 'Show me' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Start here' })).toBeVisible();
  await shot(page, '1start');
  await page.getByRole('link', { name: /Breathing regulation/ }).click();

  // Ten slow breaths, without waiting for them.
  await expect(page.getByText(/^Round 1 of 10/)).toBeVisible();
  for (let i = 0; i < 21; i++) await page.clock.runFor(6000);
  await expect(page.getByText('How do you feel now?')).toHaveCount(0);
  const toWriting = page.getByRole('button', { name: 'Next: Write it out' });
  await expect(toWriting).toBeVisible();
  await shot(page, '2breathing');
  await toWriting.click();

  await page.getByRole('textbox').last().fill('The week was a lot.');
  await page.getByRole('button', { name: /^Save/ }).first().click();
  await expect(page.getByRole('heading', { level: 1, name: 'Next' })).toBeVisible();
  await expect(page.getByRole('progressbar', { name: 'Step 3 of 3' })).toBeVisible();
  await shot(page, '3next');

  await page.getByRole('link', { name: /Ask for what you need/ }).click();
  await expect(page.getByText('When to use it')).toBeVisible();
  await shot(page, '4intro');
  await page.getByRole('button', { name: /See what they wrote/ }).click();
  await expect(page.getByRole('heading', { name: 'How it went' })).toBeVisible();
  if (process.env.PICS) { await page.waitForTimeout(500); await page.screenshot({ path: `${process.env.PICS}/${test.info().project.name.replace(/\W/g, '')}-5example.png`, fullPage: true }); }
  // Going back without finishing keeps the place.
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: 'Next' })).toBeVisible();
  await page.getByRole('button', { name: 'Stop here' }).click();
  await expect(page.getByRole('heading', { name: 'How do you feel now?' })).toBeVisible();
  await shot(page, '6feel');
  await page.getByRole('button', { name: 'Worse' }).click();
  await expect(page.getByRole('main').getByRole('link', { name: 'Get help now' })).toHaveAttribute('href', '/get-help');
  await shot(page, '7worse');
});

test('the daily practice page says what it is', async ({ page }) => {
  await open(page, '/toolkit?view=skills');
  await expect(page.getByText(/^One short skill to repeat each day/)).toBeVisible({ timeout: 20000 });
  await shot(page, '8practice');
});
