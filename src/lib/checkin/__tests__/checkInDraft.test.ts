import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clearCheckInDraft, readCheckInDraft, saveCheckInDraft, type CheckInDraft } from '../checkInDraft';

const draft: CheckInDraft = {
  turns: [{ question: 'Q1', answer: 'I froze at work' }], question: 'Q2', draft: 'half a sent', phase: 'chat',
  aiSummary: null, aiTags: ['tense'], aiThemes: [], aiZones: [],
};

describe('check-in draft', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.useRealTimers());

  it('gives back exactly what was written, to the same person only', () => {
    saveCheckInDraft('a', draft);
    expect(readCheckInDraft('a')).toEqual(draft);
    expect(readCheckInDraft('b')).toBeNull();
  });
  it('uses the prefix that signing out clears', () => {
    saveCheckInDraft('a', draft);
    expect(Object.keys(localStorage).every((k) => k.startsWith('theralink_draft_'))).toBe(true);
  });
  it('does not bring back yesterday', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 22, 21));
    saveCheckInDraft('a', draft);
    vi.setSystemTime(new Date(2026, 11, 23, 8));
    expect(readCheckInDraft('a')).toBeNull();
    expect(localStorage.length).toBe(0);
  });
  it('keeps nothing when nothing is written, and survives damaged data', () => {
    saveCheckInDraft('a', { ...draft, turns: [], draft: '  ' });
    expect(localStorage.length).toBe(0);
    localStorage.setItem('theralink_draft_checkin_a', '{oops');
    expect(readCheckInDraft('a')).toBeNull();
  });
  it('can be cleared', () => {
    saveCheckInDraft('a', draft);
    clearCheckInDraft('a');
    expect(readCheckInDraft('a')).toBeNull();
  });
});
