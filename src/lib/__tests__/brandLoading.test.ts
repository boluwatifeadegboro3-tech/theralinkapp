import { describe, it, expect } from 'vitest';
import { execSync } from 'node:child_process';

describe('branded loading only', () => {
  it('no screen uses a generic spinning circle', () => {
    const out = execSync("rg -l '\\bLoader2\\b|animate-spin rounded-full' src -g '*.tsx' || true").toString().trim();
    expect(out).toBe('');
  });
});
