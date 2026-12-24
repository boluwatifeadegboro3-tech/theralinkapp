import { describe, expect, it } from 'vitest';
import { narratorSpeaks } from '@/lib/narrator';

describe('narratorSpeaks', () => {
  it('uses the narrator only for languages it can pronounce', () => {
    expect(['en', 'en-US', 'pt-PT', 'zh-TW', 'fil', 'ta'].every(narratorSpeaks)).toBe(true);
    expect(['yo', 'ig', 'ha', 'sw', 'he', 'th', 'no', 'vi'].some(narratorSpeaks)).toBe(false);
  });
});
