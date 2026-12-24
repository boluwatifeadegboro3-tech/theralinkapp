import { afterAll, expect, it, vi } from 'vitest';
import i18n, { loadAllOfLanguage } from '@/i18n';

vi.unmock('react-i18next');
afterAll(async () => { await i18n.changeLanguage('en'); });

it('loads both halves of a language, and nothing extra for English', async () => {
  await i18n.changeLanguage('en');
  await expect(loadAllOfLanguage()).resolves.toBeUndefined();
  await i18n.changeLanguage('fr');
  await loadAllOfLanguage();
  expect(Object.keys(i18n.getResourceBundle('fr', 'common')).length).toBeGreaterThan(5);
  expect(Object.keys(i18n.getResourceBundle('fr', 'plain')).length).toBeGreaterThan(1000);
});
