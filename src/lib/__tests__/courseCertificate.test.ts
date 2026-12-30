import { describe, expect, it } from 'vitest';
import { fitText, wrapText } from '../courseCertificate';

const letters = (part: string) => part.length;

describe('The words on a certificate', () => {
  it('breaks a long course name between words', () => {
    expect(wrapText("When you're the one holding it all together", letters, 20)).toEqual(["When you're the one", 'holding it all', 'together']);
  });

  it('breaks languages written without spaces, keeping every letter', () => {
    const text = '当你独自撑起这一切的时候';
    const lines = wrapText(text, letters, 6);
    expect(lines.length).toBeGreaterThan(1);
    expect(lines.join('')).toBe(text);
  });

  it('makes a very long name smaller rather than letting it run off the page', () => {
    const { size, lines } = fitText('Oluwafunmilayo-Ngozichukwuka', 76, 34, 1, 600, (s) => (part) => part.length * s * 0.5);
    expect(size).toBeLessThan(76);
    expect(lines).toHaveLength(1);
  });

  it('leaves a short name large', () => {
    expect(fitText('Ada', 76, 34, 2, 600, (s) => (part) => part.length * s * 0.5)).toEqual({ size: 76, lines: ['Ada'] });
  });
});
