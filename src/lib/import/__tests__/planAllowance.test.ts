import { describe, it, expect } from 'vitest';
import { importAllowance } from '../planAllowance';

describe('import allowance', () => {
  it('Free plan (3 clients) with 1 client already: a 15-row file imports the first 2', () => {
    expect(importAllowance(15, 3 - 1)).toEqual({ allowed: 2, overLimit: 13 });
  });
  it('Starter plan (10 clients) with room for all rows imports them all', () => {
    expect(importAllowance(4, 10 - 2)).toEqual({ allowed: 4, overLimit: 0 });
  });
  it('a full plan imports nothing', () => {
    expect(importAllowance(5, 0)).toEqual({ allowed: 0, overLimit: 5 });
  });
  it('Pro (unlimited) imports everything', () => {
    expect(importAllowance(400, null)).toEqual({ allowed: 400, overLimit: 0 });
  });
});
