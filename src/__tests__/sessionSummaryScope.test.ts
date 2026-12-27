import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

// Leaving a therapist clears the shared mark on check-ins and exercises only.
// Anything else from before connecting could belong to an earlier therapist.
it('the session summary reads only cleared-on-leaving kinds from before connecting', () => {
  const code = readFileSync('supabase/functions/generate-session-prep/index.ts', 'utf8');
  const start = (table: string) => code.split('\n').find((l) => l.includes(`from('${table}')`) && l.includes('effectiveClientId'))?.match(/gte\('created_at', (\w+)\)/)?.[1];
  expect(['check_ins', 'user_tool_entries'].map(start)).toEqual(['since', 'since']);
  expect(['reflections', 'captured_moments', 'clinical_assessments'].map(start)).toEqual(['sinceConnected', 'sinceConnected', 'sinceConnected']);
  for (const table of ['check_ins', 'user_tool_entries']) {
    expect(code.split('\n').find((l) => l.includes(`from('${table}')`))).toContain("eq('is_shared_with_therapist', true)");
  }
});
