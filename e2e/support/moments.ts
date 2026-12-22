import { expect, type Page } from '@playwright/test';

/**
 * Walks a Moment from its first step to "How are you now?" the way someone in
 * a hurry would: skipping each step, or leaving the Overwhelmed list where it is.
 */
export async function skipToReflection(page: Page) {
  const question = page.getByText('How are you now?');
  const onwards = page.getByRole('button', { name: /skip this step|leave it here and stop/i });
  for (let i = 0; i < 12; i++) {
    await expect(question.or(onwards.first()).first()).toBeVisible({ timeout: 15000 });
    if (await question.isVisible()) return;
    // Steps cross-fade, so the button can go away mid-click; the next turn retries.
    await onwards.first().click({ timeout: 2000 }).catch(() => undefined);
    await page.waitForTimeout(400);
  }
  await expect(question).toBeVisible();
}
