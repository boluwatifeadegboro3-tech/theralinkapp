import { describe, it, expect } from 'vitest';
import { execSync } from 'node:child_process';

describe('no sparkle icons', () => {
  it('no screen uses a sparkle icon or sparkle emoji', () => {
    const out = execSync("rg -l '\\b(Sparkles?|WandSparkles|SparklesIcon)\\b|✨|✦|✧' src -g '*.tsx' -g '*.ts' -g '!**/__tests__/**' || true").toString().trim();
    expect(out).toBe('');
  });
});
