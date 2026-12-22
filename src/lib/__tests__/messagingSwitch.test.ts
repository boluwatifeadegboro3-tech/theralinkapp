import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// The therapist's main "Allow messages between sessions" switch must be
// enforced by the database, and clients read boundaries through a function,
// never the therapist's profile row.
const root = join(__dirname, '..', '..', '..');
const read = (p: string) => readFileSync(join(root, p), 'utf8');
const sql = read('supabase/migrations/20261222140000_messaging_switch_and_client_boundaries.sql');

describe('messaging switch and client boundaries', () => {
  it('client_can_message checks the main switch', () => {
    const fn = sql.slice(sql.indexOf('FUNCTION public.client_can_message'), sql.indexOf('FUNCTION public.client_messaging_status'));
    expect(fn).toContain('allow_client_messaging');
  });

  it('the status explains a global pause', () => {
    expect(sql).toContain("'therapist_disabled_global'");
  });

  it('My therapist reads boundaries through the function', () => {
    const src = read('src/components/client/MyTherapistCard.tsx');
    expect(src).toContain('get_connected_therapist_boundaries');
    expect(src).not.toMatch(/from\('profiles'\)[\s\S]{0,80}between_session_model/);
  });
});
