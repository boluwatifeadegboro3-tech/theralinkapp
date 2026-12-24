import { describe, it, expect } from 'vitest';
import { firstWeekGuide, focusForDay, orderFocusPicks, FIRST_WEEK_DAYS } from '../firstWeekGuide';
import { LIFE_EXPERIENCE_GROUPS } from '../lifeExperiences';

const label = (id: string) => `label:${id}`;

describe('Your first week follows the chosen focus areas', () => {
  it('gives every chosen area its own day before any area repeats', () => {
    const picks = orderFocusPicks(['feel_overwhelmed', 'burnt_out', 'feel_lonely', 'money_stress'], ['My exams'], label);
    // One per group first, then what they typed, then the second item of a group.
    expect(picks.map((p) => p.label)).toEqual(['label:feel_overwhelmed', 'label:feel_lonely', 'label:money_stress', 'My exams', 'label:burnt_out']);
    const covered = new Set([1, 2, 3, 4, 5, 6].map((d) => focusForDay(d, picks)?.label));
    picks.forEach((p) => expect(covered.has(p.label)).toBe(true));
  });

  it('applies each day to the area in words written for that kind of difficulty', () => {
    const picks = orderFocusPicks(['grieving_someone', 'money_stress'], [], label);
    const day1 = firstWeekGuide(1, picks);
    const day2 = firstWeekGuide(2, picks);
    expect(day1.focus?.label).toBe('label:grieving_someone');
    expect(day1.ask).toMatch(/who is missing/i);
    expect(day2.focus?.label).toBe('label:money_stress');
    expect(day2.lens).toMatch(/owed|debt advice/i);
  });

  it('gives a reason to come back on every day but the last', () => {
    for (let day = 1; day < FIRST_WEEK_DAYS; day += 1) {
      const guide = firstWeekGuide(day, []);
      expect(guide.tomorrow).toMatch(/^Tomorrow/);
      expect(guide.untilThen).toMatch(/^[A-Z].{10,}/);
      expect(guide.why.length).toBeGreaterThan(20);
    }
    const last = firstWeekGuide(7, orderFocusPicks(['feel_lonely'], [], label));
    expect(last.tomorrow).toBeNull();
    expect(last.focus).toBeNull();
  });

  it('still guides someone who chose nothing, and ignores ids it does not know', () => {
    expect(orderFocusPicks(['not_a_real_area'], [' '], label)).toEqual([]);
    const guide = firstWeekGuide(3, []);
    expect(guide.focus).toBeNull();
    expect(guide.lens.length).toBeGreaterThan(20);
  });

  it('has written guidance for every group on every working day', () => {
    for (const group of LIFE_EXPERIENCE_GROUPS) {
      const picks = [{ group: group.id, label: 'x' }];
      for (let day = 1; day < FIRST_WEEK_DAYS; day += 1) {
        expect(firstWeekGuide(day, picks).lens.length, `${group.id} day ${day}`).toBeGreaterThan(20);
      }
    }
  });

  it('asks about the situation every working day, and never answers a real problem with breathing', () => {
    for (const group of LIFE_EXPERIENCE_GROUPS) {
      for (const item of group.items) {
        const picks = orderFocusPicks([item.id], [], label);
        for (let day = 1; day < FIRST_WEEK_DAYS; day += 1) {
          const guide = firstWeekGuide(day, picks);
          expect(guide.ask, `${item.id} day ${day}`).toMatch(/\?$/);
          expect(`${guide.ask} ${guide.lens} ${guide.why} ${guide.untilThen}`, `${item.id} day ${day}`).not.toMatch(/breath/i);
        }
      }
    }
  });

  it('ends each day with tomorrow\'s own question and something to do that follows from today', () => {
    const picks = orderFocusPicks(['breakup_or_divorce', 'money_stress'], [], label);
    const day1 = firstWeekGuide(1, picks);
    // Tomorrow belongs to the next chosen area and previews the question it will ask.
    expect(day1.tomorrowFocus?.label).toBe('label:money_stress');
    expect(day1.tomorrowAsk).toBe(firstWeekGuide(2, picks).ask);
    // What to carry is written for the area worked on today, not one line for everyone.
    expect(day1.untilThen).not.toBe(firstWeekGuide(1, []).untilThen);
    expect(firstWeekGuide(6, picks).tomorrowAsk).toBeNull();
  });

  it('speaks to a breakup or divorce directly, with a plan rather than a calming exercise', () => {
    const picks = orderFocusPicks(['breakup_or_divorce'], [], label);
    expect(firstWeekGuide(1, picks).ask).toMatch(/how recent/i);
    const day2 = firstWeekGuide(2, picks);
    expect(day2.ask).toMatch(/contact them/i);
    expect(day2.lens).toMatch(/draft it here and decide in the morning/i);
    expect(firstWeekGuide(5, picks).lens).toMatch(/mute/i);
  });
});

