import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Emoji pictographs, symbols and dingbats. Allowed: the text check mark (U+2713),
// arrows, and country flags (regional indicators), which only the language and
// crisis-line pickers use.
const EMOJI = /[\u{1F000}-\u{1F1E5}\u{1F200}-\u{1FAFF}\u{2300}-\u{23FF}\u{2600}-\u{2712}\u{2714}-\u{27BF}\u{2B00}-\u{2BFF}]/u;

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (name === '__tests__' || name === 'node_modules') continue;
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(tsx?|json)$/.test(name) && !/\.test\./.test(name)) out.push(p);
  }
  return out;
}

describe('no emoji', () => {
  it('no screen, English string or app email uses an emoji', () => {
    const files = [
      ...walk('src').filter((p) => !p.includes('/i18n/locales/') || /\/locales\/en(-US)?\//.test(p)),
      ...walk('supabase/functions'),
    ];
    const offenders = files.filter((p) => EMOJI.test(readFileSync(p, 'utf8')));
    expect(offenders).toEqual([]);
  });
});
