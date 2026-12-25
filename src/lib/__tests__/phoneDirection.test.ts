import { describe, expect, it } from 'vitest';
import i18n from '@/i18n';
import { keepPhoneOrder } from '../phoneDirection';

const kept = (n: string) => `\u2066${n}\u2069`;

describe('phone numbers in right-to-left languages', () => {
  it('keeps the groups of a number in order', () => {
    for (const n of ['116 123', '1800 111 116', '+234 800 078 7746', '9-8-8', '03-7627 2929']) {
      expect(keepPhoneOrder(`اتصل ${n} الآن`, 'ar')).toBe(`اتصل ${kept(n)} الآن`);
    }
  });

  it('leaves ranges, scales and other languages alone', () => {
    for (const text of ['5-4-3-2-1', '60-90', '5 (5', '1-5', '988']) expect(keepPhoneOrder(text, 'he')).toBe(text);
    expect(keepPhoneOrder('116 123', 'fr')).toBe('116 123');
    expect(keepPhoneOrder('116 123', 'en')).toBe('116 123');
  });

  it('stays fast on a very long run of digits', () => {
    const digits = '1'.repeat(50_000);
    const started = performance.now();
    expect(keepPhoneOrder(`${digits}x`, 'ar')).toBe(`${digits}x`);
    expect(keepPhoneOrder(`12 ${digits} x`, 'ar')).toBe(`${kept(`12 ${digits}`)} x`);
    expect(performance.now() - started).toBeLessThan(1000);
  });

  it('covers translated texts, and numbers put into them', () => {
    i18n.addResource('ur', 'translation', 'phoneTest', 'کال {{number}}');
    expect(i18n.t('phoneTest', { lng: 'ur', ns: 'translation', number: '116 123' })).toBe(`کال ${kept('116 123')}`);
  });
});
