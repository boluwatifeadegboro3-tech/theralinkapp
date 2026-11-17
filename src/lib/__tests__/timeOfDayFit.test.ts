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
  it('hides a 4am step once morning starts', () => {
    expect(isPastItsTime('If you are awake right now at 4am, lie still in the dark', 7)).toBe(true);
    expect(isPastItsTime('If you are awake right now at 4am, lie still in the dark', 4)).toBe(false);
  });
  it('hides a before-bed step in the morning', () => {
    expect(isPastItsTime('Dim the lights before bed', 9)).toBe(true);
    expect(isPastItsTime('Dim the lights before bed', 15)).toBe(false);
  });
});
