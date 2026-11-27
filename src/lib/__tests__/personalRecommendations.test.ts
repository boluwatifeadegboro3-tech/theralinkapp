import { describe, expect, it } from 'vitest';
import { buildPersonalRecommendations, personalizationAllowed } from '@/lib/personalRecommendations';

const empty = { actions: [], checkIns: [], focusAreas: [], tracks: [] };

describe('buildPersonalRecommendations', () => {
  it('honours both personalisation consent switches', () => {
    expect(personalizationAllowed({ ai_features_enabled: true, ai_personalization_enabled: true })).toBe(true);
    expect(personalizationAllowed({ ai_features_enabled: false, ai_personalization_enabled: true })).toBe(false);
    expect(personalizationAllowed({ ai_features_enabled: true, ai_personalization_enabled: false })).toBe(false);
  });

  it('returns nothing when there is no evidence', () => {
    expect(buildPersonalRecommendations(empty)).toEqual([]);
  });

  it('uses an actually helpful completed activity and its real route', () => {
    const result = buildPersonalRecommendations({
      ...empty,
      actions: [{ action_title: 'Grounding', route: '/moments/ground', found_helpful: true, completed_at: '2026-11-20T10:00:00Z' }],
    });
    expect(result[0]).toMatchObject({ title: 'Grounding', to: '/moments/ground', kind: 'again' });
    expect(result[0].reason).toContain('You marked this helpful');
  });

  it('requires two low-sleep check-ins before suggesting sleep support', () => {
    const one = buildPersonalRecommendations({ ...empty, checkIns: [{ created_at: '2026-11-20', sleep_quality_int: 2, reflection_text: null, opening_answer: null, one_sentence: null }] });
    expect(one.some((item) => item.kind === 'sleep')).toBe(false);
    const two = buildPersonalRecommendations({ ...empty, checkIns: [
      { created_at: '2026-11-20', sleep_quality_int: 2, reflection_text: null, opening_answer: null, one_sentence: null },
      { created_at: '2026-11-21', sleep_quality_int: 1, reflection_text: null, opening_answer: null, one_sentence: null },
    ], now: new Date('2026-11-27T20:00:00') });
    expect(two.find((item) => item.kind === 'sleep')?.reason).toContain('2 recent check-ins');
  });

  it('never emits an external or protocol-relative route', () => {
    const result = buildPersonalRecommendations({
      ...empty,
      actions: [{ action_title: 'Unsafe link', route: '//example.com', found_helpful: true, completed_at: '2026-11-20' }],
    });
    expect(result).toEqual([]);
  });
});
