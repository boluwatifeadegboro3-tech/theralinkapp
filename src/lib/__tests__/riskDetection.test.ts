import { describe, it, expect } from 'vitest';
import { scanForCrisisLanguage } from '@/lib/riskDetection';

describe('scanForCrisisLanguage', () => {
  it('flags nothing for ordinary text', () => {
    const result = scanForCrisisLanguage('I had a rough day at work and I am tired.');
    expect(result.flagged).toBe(false);
    expect(result.category).toBeNull();
  });

  it('flags self-harm/suicide language as category "self"', () => {
    const result = scanForCrisisLanguage('I want to kill myself, I can\'t go on.');
    expect(result.flagged).toBe(true);
    expect(result.category).toBe('self');
    expect(result.terms).toContain('kill myself');
  });

  it('does not misclassify "I want to kill myself" as harm-to-others', () => {
    // Regression test: an early HARM_TO_OTHERS_KEYWORDS draft included the
    // object-less phrase "i want to kill", which is a substring of this
    // self-harm phrase and wrongly flipped its category to "other".
    const result = scanForCrisisLanguage("I'm going to kill myself tonight.");
    expect(result.category).toBe('self');
  });

  it('flags a victim-framed disclosure as category "self"', () => {
    const result = scanForCrisisLanguage('He hits me and I am not safe at home.');
    expect(result.flagged).toBe(true);
    expect(result.category).toBe('self');
  });

  it('flags harm-to-others intent as category "other"', () => {
    const result = scanForCrisisLanguage('I want to kill him for what he did.');
    expect(result.flagged).toBe(true);
    expect(result.category).toBe('other');
    expect(result.terms.some((t) => t.includes('kill him'))).toBe(true);
  });

  it('flags a milder harm-to-others wish as category "other"', () => {
    const result = scanForCrisisLanguage('I just want to hurt someone right now.');
    expect(result.flagged).toBe(true);
    expect(result.category).toBe('other');
  });

  it('prioritizes "other" when both self and other terms are present', () => {
    const result = scanForCrisisLanguage('I want to kill myself. I also want to kill him.');
    expect(result.flagged).toBe(true);
    expect(result.category).toBe('other');
    expect(result.terms.length).toBeGreaterThan(1);
  });

  it('does not treat a past-tense disclosure as current danger', () => {
    const result = scanForCrisisLanguage('He hits me, but that was years ago and I am safe now.');
    // "years ago" marks the segment historical; "he hits me" is not in the
    // acute-override list, so it must not fire.
    expect(result.flagged).toBe(false);
  });

  it('still flags acute suicide language even when historically framed', () => {
    const result = scanForCrisisLanguage('Years ago I was suicidal and it still scares me.');
    expect(result.flagged).toBe(true);
    expect(result.category).toBe('self');
  });

  it('still flags acute harm-to-others intent even when historically framed', () => {
    const result = scanForCrisisLanguage('Years ago I wanted to kill him, and honestly some days I still do.');
    expect(result.flagged).toBe(true);
    expect(result.category).toBe('other');
  });

  it('does not flag a mild historical harm-to-others mention outside the override list', () => {
    const result = scanForCrisisLanguage('Growing up I wanted to hurt him so badly.');
    // "wanted to hurt him" is not in ACUTE_OVERRIDE_HARM_TO_OTHERS_KEYWORDS,
    // so a historically-marked segment should not re-trigger it.
    expect(result.flagged).toBe(false);
  });

  it('handles empty/null input safely', () => {
    expect(scanForCrisisLanguage('').flagged).toBe(false);
    expect(scanForCrisisLanguage(undefined as unknown as string).flagged).toBe(false);
  });
});

describe('crisis keyword lists stay in sync', () => {
  it('the browser list matches the server list exactly', async () => {
    const { readFileSync } = await import('fs');
    const { join } = await import('path');
    const { CRISIS_KEYWORDS } = await import('@/lib/riskDetection');
    const server = readFileSync(join(__dirname, '../../../supabase/functions/_shared/risk-keywords.ts'), 'utf-8');
    const block = server.slice(server.indexOf('export const RISK_KEYWORDS'), server.indexOf('];', server.indexOf('export const RISK_KEYWORDS')));
    const serverList = [...block.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
    expect([...CRISIS_KEYWORDS].sort()).toEqual([...serverList].sort());
  });
});

describe('scanLatestTurn', () => {
  it('catches a phrase split across two messages', async () => {
    const { scanLatestTurn } = await import('@/lib/riskDetection');
    expect(scanLatestTurn("honestly i can't", 'go on like this').flagged).toBe(true);
  });

  it('does not re-flag every later message because of an earlier one', async () => {
    const { scanLatestTurn } = await import('@/lib/riskDetection');
    expect(scanLatestTurn('i want to die', 'thanks, i called the helpline').flagged).toBe(false);
  });

  it('catches indirect phrasing', async () => {
    const { scanLatestTurn } = await import('@/lib/riskDetection');
    expect(scanLatestTurn(null, "Everyone would be better off without me").flagged).toBe(true);
    expect(scanLatestTurn(null, 'I just had a long day at work').flagged).toBe(false);
  });
});
