import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

// DesktopShell's top bar carries Back on tablets and computers. A screen's own
// header Back hides itself there only when it sits inside DesktopShell, so a
// header placed outside the shell would show a second Back.
function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return name === '__tests__' ? [] : files(p);
    return p.endsWith('.tsx') ? [p] : [];
  });
}

describe('one Back button per screen', () => {
  it('screens using DesktopShell keep their header Back inside it', () => {
    const offenders: string[] = [];
    for (const file of files('src/pages')) {
      const src = readFileSync(file, 'utf8');
      if (!src.includes('<DesktopShell')) continue;
      for (const m of src.matchAll(/<(PageHeader|PhotoHeader|SmartBackButton)\b/g)) {
        const before = src.slice(0, m.index);
        const open = (before.match(/<DesktopShell\b/g) ?? []).length;
        const close = (before.match(/<\/DesktopShell>/g) ?? []).length;
        if (open <= close) offenders.push(`${file}: ${m[1]}`);
      }
    }
    expect(offenders).toEqual([]);
  });
});
