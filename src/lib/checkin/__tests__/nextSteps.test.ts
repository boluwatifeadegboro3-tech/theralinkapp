import { describe, it, expect } from 'vitest';
import type { TFunction } from 'i18next';
import { buildNextStepsPlan, type CheckInSignals, type CheckInTone } from '../nextSteps';

/** These tests only assert on ids/routes, never on translated text, so a stub that echoes the key back is enough. */
const t = ((key: string) => key) as unknown as TFunction;

/**
 * Pathnames that exist as routes in src/App.tsx. Every check-in next-step must
 * deep-link to one of these — a step that points at a route that doesn't exist
 * strands the user on a loading screen. Keep this list in sync with App.tsx.
 */
const VALID_PATHNAMES = new Set([
  '/emergency-calm',
  '/moments/spiralling',
  '/moments/ground',
  '/moments/grief',
  '/moments/faraway',
  '/moments/low',
  '/moments/lonely',
  '/moments/anxious',
  '/moments/overthinking',
  '/moments/numb',
  '/moments/panicky',
  '/tools',
  '/tools/cold-reset',
  '/tools/tipp',
  '/journal/new',
  '/ritual/evening',
  '/thera',
  '/reflect',
  '/check-in',
  '/dashboard',
]);

const base: CheckInSignals = {
  moodInt: 5,
  stressInt: 4,
  bodyZones: [],
  moodWords: [],
  themes: [],
  tone: 'mixed',
  openingText: '',
  oneSentence: '',
  lifeContext: [],
};

/** Signal combos designed to trigger each candidate branch in nextSteps.ts. */
const scenarios: { name: string; signals: CheckInSignals }[] = [
  { name: 'high stress → breathe_now', signals: { ...base, stressInt: 8 } },
  { name: 'throat tension → breathe_now', signals: { ...base, bodyZones: ['throat_chest'] } },
  { name: 'overthinking → spiral_tool', signals: { ...base, themes: ['overthinking'], openingText: 'I keep spiralling' } },
  { name: 'anger → cold_reset', signals: { ...base, tone: 'angry' as CheckInTone } },
  { name: 'grief → grief_moment', signals: { ...base, oneSentence: 'I miss them so much' } },
  { name: 'numb → far_away', signals: { ...base, openingText: 'I feel numb and far away' } },
  { name: 'low mood → ground_now + journal_heavy', signals: { ...base, moodInt: 3 } },
  { name: 'tired → evening_ritual', signals: { ...base, tone: 'tired' as CheckInTone } },
  { name: 'positive → capture_win', signals: { ...base, moodInt: 8, stressInt: 2, tone: 'positive' as CheckInTone } },
  { name: 'long text → talk_to_thera', signals: { ...base, openingText: 'Today has been a lot and I want to talk through what happened in detail.', oneSentence: 'I just need somewhere to put all of this down right now.' } },
  { name: 'no signals → fallbacks', signals: { ...base } },
  { name: 'mixed everything', signals: { ...base, stressInt: 8, themes: ['overthinking', 'frustration'], tone: 'angry' as CheckInTone, oneSentence: 'I am spiralling and furious and grieving the loss', lifeContext: ['grief'], openingText: 'everything feels numb and far away' } },
];

describe('buildNextStepsPlan routes', () => {
  it('a calm check-in has no generic distress plan', () => {
    expect(buildNextStepsPlan({ ...base, distressed: false }, t).steps).toEqual([]);
  });
  it('a good check-in gets a positive reflection rather than emergency calming', () => {
    const steps = buildNextStepsPlan({ ...base, moodInt: 8, stressInt: 2, tone: 'positive', openingText: 'I enjoyed time with my friend', distressed: false }, t).steps;
    expect(steps.map(step => step.id)).toEqual(['capture_win']);
    expect(new URL(steps[0].route, 'https://theralinkapp.me').searchParams.get('prompt')).toContain('I enjoyed time with my friend');
  });
  for (const { name, signals } of scenarios) {
    it(`${name}: every step route resolves to a real app route`, () => {
      const plan = buildNextStepsPlan(signals, t);
      expect(plan.steps.length).toBeGreaterThan(0);
      for (const step of plan.steps) {
        const [pathname] = step.route.split('?');
        expect(VALID_PATHNAMES.has(pathname), `step "${step.id}" routes to "${pathname}" which is not a registered route`).toBe(true);
      }
    });
  }

  it('every candidate id is covered by at least one scenario', () => {
    const ids = new Set<string>();
    for (const { signals } of scenarios) {
      for (const step of buildNextStepsPlan(signals, t).steps) ids.add(step.id);
    }
    const expected = [
      'breathe_now', 'spiral_tool', 'cold_reset', 'grief_moment',
      'far_away', 'ground_now', 'journal_heavy', 'evening_ritual',
      'capture_win', 'talk_to_thera', 'ground_fallback', 'journal_fallback',
    ];
    for (const id of expected) {
      expect(ids.has(id), `candidate "${id}" was never produced by any scenario`).toBe(true);
    }
  });
});
