import { describe, it, expect } from 'vitest';
import { checkInFocusRows } from '../addToFocus';
import type { NextStepsPlan } from '../nextSteps';

const plan: NextStepsPlan = { theme: 'Work stress', steps: [
  { id: 'write', title: 'Write about the meeting', detail: 'Name what felt difficult in the meeting.', when: 'Today', cta: 'Open', route: '/journal/new', tool: 'journal' },
  { id: 'talk', title: 'Talk to Thera about the meeting', detail: 'Explore the worry you described about speaking up.', when: 'Right now', cta: 'Open', route: '/thera', tool: 'thera' },
] };

describe('accepting a check-in plan into Today’s Focus', () => {
  it('appends without changing existing steps', () => {
    const existing = [{ slot: 'right_now', note: null }, { slot: 'extra_4', note: null }];
    const before = structuredClone(existing);
    const rows = checkInFocusRows('person', 'checkin', plan, existing, [], 'en', '2026-11-26');
    expect(rows.map((r) => r.slot)).toEqual(['extra_5', 'extra_6']);
    expect(existing).toEqual(before);
    expect(rows.map((r) => r.body)).toEqual(plan.steps.map((s) => s.detail));
    expect(rows.every((r) => r.user_id === 'person' && r.focus_date === '2026-11-26')).toBe(true);
  });
  it('does not re-add steps from an already accepted check-in', () => {
    expect(checkInFocusRows('person', 'checkin', plan, [{ slot: 'extra_1', note: 'checkin:checkin:write' }, { slot: 'extra_2', note: 'checkin:checkin:talk' }], [], 'en', '2026-11-26')).toEqual([]);
  });
  it('does not add steps the person has already finished', () => {
    expect(checkInFocusRows('person', 'checkin', plan, [], ['write'], 'en', '2026-11-26').map((r) => r.title)).toEqual(['Talk to Thera about the meeting']);
  });
  it('carries the exact step context into Thera', () => {
    const rows = checkInFocusRows('person', 'checkin', plan, [], [], 'en', '2026-11-26');
    const query = new URL(rows[1].route ?? '', 'http://localhost').searchParams;
    expect(query.get('from')).toBe('focus_step');
    expect(query.get('ref')).toBe('Talk to Thera about the meeting. Explore the worry you described about speaking up.');
  });
});