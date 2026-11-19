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

import { orderForNow, slotsForHour } from '@/lib/timeOfDayFit';
describe('time of day step order', () => {
  const steps = [{ slot: 'right_now' }, { slot: 'this_afternoon' }, { slot: 'tonight' }];
  it('leads with the morning step before noon', () => { expect(orderForNow(steps, 9)[0].slot).toBe('right_now'); });
  it('leads with the afternoon step at 2pm', () => { expect(orderForNow(steps, 14)[0].slot).toBe('this_afternoon'); });
  it('leads with the evening step at 6pm', () => { expect(orderForNow(steps, 18)[0].slot).toBe('tonight'); });
  it('keeps every step', () => { expect(orderForNow(steps, 14)).toHaveLength(3); expect(slotsForHour(3)).toEqual(['tonight']); });
});

import { dayPartLabel } from '@/lib/timeOfDayFit';
describe('early morning (4am) follows the clock', () => {
  it('calls 4am the morning, not the evening', () => {
    expect(dayPartLabel(4)).toBe('This morning');
    expect(dayPartLabel(3)).toBe('Tonight');
    expect(dayPartLabel(17)).toBe('This evening');
  });
  it('leads with a morning step at 4am', () => {
    expect(slotsForHour(4)).toEqual(['right_now', 'later_today']);
    expect(orderForNow([{ slot: 'tonight' }, { slot: 'right_now' }], 4)[0].slot).toBe('right_now');
  });
  it('hides a bedtime step at 4am', () => {
    expect(isPastItsTime('4-7-8 breathing at bedtime', 4)).toBe(true);
    expect(isPastItsTime('4-7-8 breathing at bedtime', 3)).toBe(false);
  });
});
