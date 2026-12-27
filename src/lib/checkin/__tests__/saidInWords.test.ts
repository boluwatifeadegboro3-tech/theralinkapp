import { describe, expect, it } from 'vitest';
import { claimsBodyTension, dayName, namedBodyZones, whenSaid } from '../../../../supabase/functions/_shared/said-in-words';
import { analyzeCheckInText } from '@/pages/check-in-flow/logic';

describe('the check-in only repeats what was said', () => {
  it.each(['Nervous about the presentation', 'I feel so sad and low', 'I am angry with my boss', 'Exhausted, no energy', 'I keep overthinking, my mind is busy', 'I came back ahead of time, sick of it'])(
    'adds no part of the body to "%s"', (text) => {
      expect(analyzeCheckInText(text).bodyZones).toEqual([]);
    });
  it('keeps the parts of the body someone names', () => {
    expect(analyzeCheckInText('My chest is tight and my stomach is in knots').bodyZones).toEqual(['throat_chest', 'stomach']);
    expect(analyzeCheckInText('My shoulders ache and my hands are shaking').bodyZones).toEqual(['shoulders', 'hands']);
  });
  it('drops a reported body area with no words behind it', () => {
    const said = ['Nervous about it, and my belly hurts'];
    expect(namedBodyZones([{ zone: 'stomach', words: 'my belly' }, { zone: 'throat_chest', words: 'tight chest' }, { zone: 'hands', words: 'Nervous' }], said, ['nervous'])).toEqual(['stomach']);
    expect(namedBodyZones(['stomach'], said)).toEqual([]);
    expect(namedBodyZones([{ zone: 'stomach', words: '胃' }], ['胃が痛い'])).toEqual(['stomach']);
  });
  it('spots a line that claims to know how a body feels', () => {
    expect(claimsBodyTension('Your chest and stomach are holding onto tension, so breathe.')).toBe(true);
    expect(claimsBodyTension('Place a hand on your chest and breathe out slowly.')).toBe(false);
  });
});

describe('the day something was said', () => {
  const now = new Date('2026-12-27T03:46:00Z');
  it('puts tomorrow on the day after it was written', () => {
    expect(whenSaid('2026-12-27T03:43:00Z', 'Europe/London', now)).toBe('written today, Sunday 27 December; "tomorrow" in it means Monday 28 December');
    expect(whenSaid('2026-12-26T20:00:00Z', 'Europe/London', now)).toContain('written yesterday, Saturday 26 December; "tomorrow" in it means Sunday 27 December');
    expect(whenSaid('2026-12-24T10:00:00Z', 'Europe/London', now)).toContain('3 days ago');
  });
  it('uses the day where the person is, and survives a bad time zone or date', () => {
    expect(dayName(now, 'America/New_York')).toBe('Saturday 26 December');
    expect(dayName(now, 'not a zone')).toBe('Sunday 27 December');
    expect(whenSaid(null, undefined, now)).toBe('day unknown');
  });
});
