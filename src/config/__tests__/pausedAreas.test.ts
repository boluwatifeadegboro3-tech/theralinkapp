import { describe, expect, it } from 'vitest';
import { PAUSABLE_AREAS, isPausedFor, pausableAreaForPath, pausedAreaIds } from '../pausedAreas';

const area = (id: string) => PAUSABLE_AREAS.find((a) => a.id === id)!;
const client = { signedIn: true, isAdmin: false };

describe('pausing parts of the app', () => {
  it('only Peer circles starts paused, until an admin opens it', () => {
    expect([...pausedAreaIds(undefined)]).toEqual(['circles']);
    expect(pausedAreaIds([{ key: 'pause_circles', enabled: false }]).size).toBe(0);
  });

  it('a paused part is closed to clients and visitors, and stays open to admins', () => {
    const paused = pausedAreaIds([{ key: 'pause_find_therapist', enabled: true }, { key: 'pause_circles', enabled: false }]);
    expect(isPausedFor(area('find-therapist'), paused, client)).toBe(true);
    expect(isPausedFor(area('find-therapist'), paused, { signedIn: false, isAdmin: false })).toBe(true);
    expect(isPausedFor(area('find-therapist'), paused, { signedIn: true, isAdmin: true })).toBe(false);
    expect(isPausedFor(area('circles'), paused, client)).toBe(false);
  });

  it('a paused Library stays open to visitors who are not signed in', () => {
    const paused = pausedAreaIds([{ key: 'pause_library', enabled: true }]);
    expect(isPausedFor(area('library'), paused, client)).toBe(true);
    expect(isPausedFor(area('library'), paused, { signedIn: false, isAdmin: false })).toBe(false);
    expect(pausableAreaForPath('/library/sleep-basics')).toBeUndefined();
    expect(pausableAreaForPath('/library?guide=sleep-basics')).toBeUndefined();
    expect(pausableAreaForPath('/library?topics=all')?.id).toBe('library');
  });

  it.each(['/get-help', '/emergency-calm', '/settings/privacy', '/my-therapist', '/therapist', '/check-in', '/dashboard', '/thera', '/toolkit'])(
    '%s can never be paused',
    (path) => { expect(pausableAreaForPath(path)).toBeUndefined(); },
  );

  it('finds the part a screen belongs to, whatever follows the address', () => {
    expect(pausableAreaForPath('/find-support?focus=sleep')?.id).toBe('find-therapist');
    expect(pausableAreaForPath('/enterprise/')?.id).toBe('organisations');
  });
});
