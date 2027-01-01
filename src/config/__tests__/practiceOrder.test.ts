import { expect, it } from 'vitest';
import { strongestFirst } from '../practiceGroups';
import { PRACTICE_GUIDES } from '../practiceGuides';

it('shows practices from a treatment before the light ones, and keeps them all', () => {
  const names = ['Two-Minute Tidy', 'Behavioral Activation', 'Music Lift', 'Do One Thing'];
  expect(strongestFirst(names.map((name) => ({ name }))).map((p) => p.name)).toEqual(['Behavioral Activation', 'Do One Thing', 'Two-Minute Tidy', 'Music Lift']);
  // A misspelt name in the list would move nothing.
  const all = Object.keys(PRACTICE_GUIDES).map((name) => ({ name }));
  expect(strongestFirst(all).slice(-11).map((p) => p.name)).toContain('Confident Posture');
});
