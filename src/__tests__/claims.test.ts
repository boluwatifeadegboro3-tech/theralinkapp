import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { describe, expect, it } from 'vitest';
import { OFFERED_ASSESSMENT_TYPES } from '@/hooks/useClinicalAssessments';

const read = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? read(join(dir, e.name)) : [readFileSync(join(dir, e.name), 'utf-8')]);

describe('what Theralink says about itself', () => {
  const words = read('src/i18n/locales').join('\n');
  it('makes no claim we cannot show evidence for', () => {
    expect(words).not.toMatch(/HIPAA[- ](aligned|compliant)|clinically proven|TLS 1\.3|that actually work/i);
  });
  it('does not offer or contain the WHO-5, which is licensed for non-commercial use only', () => {
    expect(OFFERED_ASSESSMENT_TYPES).not.toContain('who5');
    expect(words).not.toMatch(/cheerful and in good spirits/i);
  });
});
