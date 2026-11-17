import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clearMomentState, momentReturnRoute, momentStorageKey, readMomentState, withMomentReturn, writeMomentState } from '../momentContinuity';
import { advanceRightNowSequence, startRightNowSequence } from '../rightNowSequence';

beforeEach(() => { sessionStorage.clear(); vi.useRealTimers(); });

describe('moment continuity', () => {
  it('preserves writing and step position across a detour without mixing accounts', () => {
    const key = momentStorageKey('client-a', '/moments/anxious', 'step');
    writeMomentState(key, 2);
    expect(readMomentState(key, 0)).toBe(2);
    expect(readMomentState(momentStorageKey('client-b', '/moments/anxious', 'step'), 0)).toBe(0);
    clearMomentState('client-a', '/moments/anxious');
    expect(readMomentState(key, 0)).toBe(0);
  });
  it('keeps the original sequence marker when returning from Thera', () => {
    const original = '/moments/anxious?from=right_now&step=first';
    const destination = withMomentReturn('/thera?from=moment_anxious&ref=commute', original);
    const params = new URL(destination, 'https://theralinkapp.me').searchParams;
    expect(momentReturnRoute(params.get('returnTo'))).toBe(original);
    expect(params.get('ref')).toBe('commute');
  });
  it('rejects external and unrelated return destinations', () => {
    expect(momentReturnRoute('//evil.example/moments/anxious')).toBeNull();
    expect(momentReturnRoute('https://evil.example/moments/anxious')).toBeNull();
    expect(momentReturnRoute('/moments/../../auth')).toBeNull();
    expect(momentReturnRoute('/admin')).toBeNull();
  });
  it('offers reflection only after the last of all selected activities', () => {
    startRightNowSequence([{ id: 'first', route: '/moments/anxious' }, { id: 'second', route: '/moments/ground' }, { id: 'third', route: '/moments/numb' }]);
    expect(advanceRightNowSequence('first')).toBe('/moments/ground?from=right_now&step=second');
    expect(advanceRightNowSequence('second')).toBe('/moments/numb?from=right_now&step=third');
    expect(advanceRightNowSequence('third')).toBe('/dashboard');
    expect(advanceRightNowSequence('third')).toBeNull();
  });
  it('expires old session writing', () => {
    vi.useFakeTimers();
    const key = momentStorageKey('client-a', '/moments/numb', 'note');
    writeMomentState(key, 'A difficult morning');
    vi.advanceTimersByTime(2 * 60 * 60 * 1000 + 1);
    expect(readMomentState(key, '')).toBe('');
  });
});