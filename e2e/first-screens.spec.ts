import { expect, test } from '@playwright/test';

/**
 * The first download carries only the text of the screens a visitor can land
 * on. These pages must work when the rest of the text never arrives -- above
 * all the crisis page and the calm-down tool.
 */
const pages: Array<[string, string | RegExp]> = [
  ['/', /Mental wellbeing/],
  ['/auth', /.+/],
  ['/get-help', 'Get Help Now'],
  ['/emergency-calm', /.+/],
  ['/mental-health', /going through/],
];

for (const [path, heading] of pages) {
  test(`${path} works without the text of the other screens`, async ({ page }) => {
    await page.route('**/i18n/english/otherScreens*', (route) => route.abort());
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name: heading }).first()).toBeAttached({ timeout: 15000 });
    await expect(page.getByText('Something went wrong')).toHaveCount(0);
    // A missing text shows as its internal name, such as "crisisSupport.title".
    expect(await page.locator('body').innerText()).not.toMatch(/\b[a-z]+[A-Za-z]*\.[a-z]+[A-Za-z]*\.[a-zA-Z.]+\b/);
  });
}
