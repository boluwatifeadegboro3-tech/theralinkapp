import { describe, it, expect } from 'vitest';
import { parseNoteSections } from '../sessionNoteSections';

describe('parseNoteSections', () => {
  it('splits a SOAP note into four sections', () => {
    const s = parseNoteSections('S (Subjective):\nLong shifts.\n\nO (Objective):\nTired.\n\nA (Assessment):\nLow mood.\n\nP (Plan):\n- Boundary at work\n- Wind-down');
    expect(s.map((x) => x.soapKey)).toEqual(['S', 'O', 'A', 'P']);
    expect(s[3].blocks[0]).toEqual({ kind: 'list', lines: ['Boundary at work', 'Wind-down'] });
  });

  it('keeps headings and paragraphs in free text', () => {
    const s = parseNoteSections('Presenting concerns:\nWork stress and poor sleep.\n\nShe felt better by the end.\n\n**Risk**\nNo risk indicators.');
    expect(s[0].heading).toBe('Presenting concerns');
    expect(s[0].blocks).toHaveLength(2);
    expect(s[1].heading).toBe('Risk');
  });

  it('treats plain text without headings as paragraphs', () => {
    const s = parseNoteSections('First paragraph.\nStill first.\n\nSecond paragraph.');
    expect(s).toHaveLength(1);
    expect(s[0].heading).toBeUndefined();
    expect(s[0].blocks.map((b) => b.lines.join(' '))).toEqual(['First paragraph. Still first.', 'Second paragraph.']);
  });

  it('returns nothing for an empty note', () => {
    expect(parseNoteSections('  ')).toEqual([]);
  });
});
