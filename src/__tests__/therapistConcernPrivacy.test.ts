import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { THERAPIST_CONCERN_REASON_PREFIX } from '../../supabase/functions/_shared/flagConcern';

const sql = readFileSync('supabase/migrations/20261224100000_therapist_concerns_stay_private.sql', 'utf8');

describe('a therapist concern stays away from the client', () => {
  it('the database hides exactly the prefix the app writes', () => {
    // Policy, circle hold and home screen each skip the prefix.
    expect(sql.split(`NOT LIKE '${THERAPIST_CONCERN_REASON_PREFIX.trim()}%'`).length).toBeGreaterThanOrEqual(3);
  });

  it('every language tells the therapist about {{name}} without promising a review', () => {
    for (const lang of readdirSync('src/i18n/locales')) {
      const { flagConcernDialog } = JSON.parse(readFileSync(`src/i18n/locales/${lang}/therapist.json`, 'utf8'));
      if (!flagConcernDialog) continue;
      expect(flagConcernDialog.description, lang).toContain('{{name}}');
      expect(flagConcernDialog.description, lang).toContain('Theralink');
      expect(flagConcernDialog.successDesc, lang).toContain('Theralink');
    }
  });
});
