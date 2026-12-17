import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Therapists read shared check-ins only through the words-only view; the
// rating columns must never come back into it, and therapist screens must not
// query check_ins directly.
const root = join(__dirname, '..', '..', '..');
const read = (p: string) => readFileSync(join(root, p), 'utf8');

describe('therapist check-in rating lock', () => {
  it('the view has no rating columns', () => {
    const sql = read('supabase/migrations/20261217140000_therapist_checkin_rating_lock.sql');
    const view = sql.slice(sql.indexOf('CREATE VIEW public.therapist_shared_check_ins'));
    for (const col of ['mood_int', 'stress_int', 'sleep_quality_int', 'energy_level_int', 'wellbeing_score', 'wellbeing_inputs']) {
      expect(view).not.toContain(col);
    }
  });

  it.each([
    'src/components/therapist/TherapistInsightsView.tsx',
    'src/components/therapist/ClientOverviewInsights.tsx',
    'src/pages/TherapistClient.tsx',
  ])('%s reads the view, not check_ins', (file) => {
    const src = read(file);
    expect(src).not.toMatch(/from\(['"]check_ins['"]\)/);
    expect(src).toContain("from('therapist_shared_check_ins')");
  });
});
