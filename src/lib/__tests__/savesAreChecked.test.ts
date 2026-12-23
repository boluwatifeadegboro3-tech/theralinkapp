import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

const ROOT = path.resolve(__dirname, '../../components/tools');
const files = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? (e.name === '__tests__' ? [] : files(path.join(dir, e.name))) : e.name.endsWith('.tsx') ? [path.join(dir, e.name)] : []);

// An exercise once said "Saved" and cleared the page even when saving failed.
describe('Toolkit saves', () => {
  it('always look at the result of a save before saying it worked', () => {
    const unchecked = files(ROOT).filter((f) => /^\s*await saveToolEntry\(/m.test(fs.readFileSync(f, 'utf8')));
    expect(unchecked.map((f) => path.relative(ROOT, f))).toEqual([]);
  });

  it('say something when a save fails', () => {
    const silent = files(ROOT).filter((f) => {
      const s = fs.readFileSync(f, 'utf8');
      return (s.match(/useMutation\(\{/g)?.length ?? 0) > (s.match(/onError:/g)?.length ?? 0);
    });
    expect(silent.map((f) => path.relative(ROOT, f))).toEqual([]);
  });
});
