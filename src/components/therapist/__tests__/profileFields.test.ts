import { describe, it, expect } from 'vitest';
import { changedPayload, hoursSummary, isTakingClients, toEditable, toList } from '../profile/profileFields';

describe('changedPayload', () => {
  const saved = toEditable({ nickname: 'Amara', therapist_bio: 'Old', public_bio: 'Old', welcome_message: 'Hi', therapist_specialties: ['Grief'], public_focus_areas: ['Grief'], banner_url: null });

  it('sends nothing when nothing was changed, so no draft goes to an admin by itself', () => {
    for (const s of ['identity', 'clinical', 'fit', 'fees', 'credentials', 'availability'] as const) expect(changedPayload(s, { ...saved }, saved)).toEqual({});
  });
  it('reaches the copies clients are shown', () => {
    expect(changedPayload('identity', { ...saved, therapist_bio: 'New', nickname: 'Amara O' }, saved)).toEqual({ nickname: 'Amara O', public_display_name: 'Amara O', therapist_bio: 'New', public_bio: 'New' });
    expect(changedPayload('fit', { ...saved, therapist_specialties: 'Grief\nStress at work\n' }, saved)).toEqual({ therapist_specialties: ['Grief', 'Stress at work'], public_focus_areas: ['Grief', 'Stress at work'] });
  });
  it('keeps checked words beside the live ones', () => {
    expect(changedPayload('clinical', { ...saved, welcome_message: 'Hello' }, saved)).toEqual({ welcome_message_pending: 'Hello' });
  });
  it('shows a waiting draft', () => expect(toEditable({ welcome_message: 'a', welcome_message_pending: 'b' }).welcome_message).toBe('b'));
});

describe('small readers', () => {
  it('reads lists', () => expect(toList('CBT\n ACT ;\n')).toEqual(['CBT', 'ACT']));
  it('follows what clients are shown about taking new people', () => {
    expect(isTakingClients({ public_accepting_clients: false, therapist_available: true })).toBe(false);
    expect(isTakingClients({})).toBe(true);
  });
  it('sums up the week, Monday first', () => {
    const d = (n: number) => 'SMTWtFs'[n];
    const slot = (day_of_week: number, start_time = '09:00:00') => ({ day_of_week, start_time, end_time: '17:00:00' });
    expect(hoursSummary([slot(0), slot(1)], d)).toBe('M, S · 09:00–17:00');
    expect(hoursSummary([slot(1), slot(2, '10:00:00')], d)).toBe('M, T');
    expect(hoursSummary([], d)).toBe('');
  });
});
