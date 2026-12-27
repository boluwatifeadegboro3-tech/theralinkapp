import { describe, expect, it } from 'vitest';
import { hiddenByRecord } from '../useSavedWork';

describe('what a "done" or "removed" record hides in Saved work', () => {
  const removedAt = '2026-12-20T10:00:00.000Z';

  it('hides the plan that was removed', () => {
    expect(hiddenByRecord({ kind: 'tool', createdAt: '2026-12-19T09:00:00.000Z' }, removedAt)).toBe(true);
  });

  it('shows a new plan saved from the same exercise afterwards', () => {
    expect(hiddenByRecord({ kind: 'tool', createdAt: '2026-12-27T09:00:00.000Z' }, removedAt)).toBe(false);
    expect(hiddenByRecord({ kind: 'thought_challenge', createdAt: '2026-12-27T09:00:00.000Z' }, removedAt)).toBe(false);
  });

  it('keeps a retired programme retired, and shows anything with no record', () => {
    expect(hiddenByRecord({ kind: 'track', createdAt: '2026-12-27T09:00:00.000Z' }, removedAt)).toBe(true);
    expect(hiddenByRecord({ kind: 'tool', createdAt: '2026-12-27T09:00:00.000Z' }, undefined)).toBe(false);
  });
});
