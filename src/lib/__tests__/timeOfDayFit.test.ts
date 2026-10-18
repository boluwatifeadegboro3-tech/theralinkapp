import { describe, it, expect } from 'vitest';
import { fitsNow, isPastItsTime } from '../timeOfDayFit';

describe('time-of-day fit', () => {
  it('hides a breakfast step in the afternoon', () => {
    expect(isPastItsTime('Unclench your hands during breakfast', 14)).toBe(true);
  });
  it('keeps a breakfast step in the morning', () => {
    expect(isPastItsTime('Unclench your hands during breakfast', 8)).toBe(false);
  });
  it('hides a lunch step in the evening', () => {
    expect(isPastItsTime('Lunch away from your desk', 19)).toBe(true);
  });
  it('keeps completed steps visible', () => {
    expect(fitsNow([{ title: 'breakfast', status: 'completed' }], 15)).toHaveLength(1);
  });
});
