import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { scanForCrisisLanguage } from '@/lib/riskDetection';
import { MUST_FLAG, MUST_NOT_FLAG } from '../phrases';
import { MUST_FLAG_MORE, MUST_NOT_FLAG_MORE } from '../phrasesMore';
import { languages } from '@/lib/languages';
import { crisisCheckSql } from '../sql';

describe.each(Object.entries({ ...MUST_FLAG, ...MUST_FLAG_MORE }))('crisis check, must notice: %s', (_language, lines) => {
  it.each(lines)('%s', (line) => { expect(scanForCrisisLanguage(line).flagged).toBe(true); });
});
describe.each(Object.entries({ ...MUST_NOT_FLAG, ...MUST_NOT_FLAG_MORE }))('crisis check, ordinary writing: %s', (_language, lines) => {
  it.each(lines)('%s', (line) => { expect(scanForCrisisLanguage(line).terms).toEqual([]); });
});
describe('crisis check', () => {
  it('covers every language the app offers', () => {
    const named = new Set([...Object.keys(MUST_FLAG), ...Object.keys(MUST_FLAG_MORE)]);
    for (const { name } of languages) expect(named, name).toContain(name.replace(/ \(.*/, '').toLowerCase());
  });
  it('ignores how an apostrophe is typed', () => {
    for (const a of ["'", '’', '‘', '`', 'ʼ', '′', '']) expect(scanForCrisisLanguage(`I can${a}t go on`).flagged).toBe(true);
  });
  it('keeps wanting to hurt someone else apart from wanting to die', () => {
    expect(scanForCrisisLanguage('quiero matarlo').category).toBe('other');
    expect(scanForCrisisLanguage('quiero matarme').category).toBe('self');
    expect(scanForCrisisLanguage('je vais le tuer').category).toBe('other');
    expect(scanForCrisisLanguage('أريد أن أقتل نفسي').category).toBe('self');
  });
  it('the database copy is the same as the app\'s list', () => {
    const dir = join(__dirname, '../../../../supabase/migrations');
    const newest = readdirSync(dir).sort().reverse().find((f) => readFileSync(join(dir, f), 'utf-8').includes('FUNCTION public.scan_text_for_risk'));
    // Failing? The lists changed: add a migration with the text from src/test/crisis/print-sql.mts.
    expect(readFileSync(join(dir, newest!), 'utf-8').includes(crisisCheckSql())).toBe(true);
  });
});
