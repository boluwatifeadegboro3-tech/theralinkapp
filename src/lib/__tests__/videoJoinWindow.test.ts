import { describe, it, expect } from 'vitest';
import { videoJoinState } from '../videoJoinWindow';

const START = new Date('2026-11-15T14:00:00Z');
const at = (minutesFromStart: number) => new Date(START.getTime() + minutesFromStart * 60_000);

describe('videoJoinState', () => {
  it('stays locked until 10 minutes before the start', () => {
    expect(videoJoinState(START, 50, at(-11))).toMatchObject({ canJoin: false, opensInMinutes: 1 });
    expect(videoJoinState(START, 50, at(-10)).canJoin).toBe(true);
  });

  it('stays open until 30 minutes after the booked end, then closes', () => {
    expect(videoJoinState(START, 50, at(80)).canJoin).toBe(true);
    expect(videoJoinState(START, 50, at(81))).toMatchObject({ canJoin: false, ended: true });
  });

  it('a cancelled session can never be joined', () => {
    expect(videoJoinState(START, 50, at(0), 'cancelled').canJoin).toBe(false);
  });
});
