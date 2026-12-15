import { describe, it, expect } from 'vitest';
import { shortTime } from '../shortTime';

const now = new Date('2026-12-15T12:00:00Z').getTime();
const ago = (ms: number) => new Date(now - ms).toISOString();

describe('shortTime', () => {
  it('uses short relative labels', () => {
    expect(shortTime(ago(20_000), now)).toBe('Just now');
    expect(shortTime(ago(5 * 60_000), now)).toBe('5m ago');
    expect(shortTime(ago(2 * 3_600_000), now)).toBe('2h ago');
    expect(shortTime(ago(30 * 3_600_000), now)).toBe('Yesterday');
    expect(shortTime(ago(3 * 86_400_000), now)).toBe('3 days ago');
  });
});
