import { describe, expect, it } from 'vitest';
import home from '../Dashboard.tsx?raw';

// Owner's rule: unfinished saved work is listed under History, never on Home.
describe('Home', () => {
  it('does not show saved work', () => {
    expect(home).not.toMatch(/SavedWork|useSavedWork/);
  });
});
