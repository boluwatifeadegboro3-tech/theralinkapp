import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { parse } from 'acorn';
import { describe, expect, it } from 'vitest';

describe('published browser syntax', () => {
  it('lowers class static blocks that Chrome 90 cannot parse', async () => {
    // Read the actual configured targets, rather than testing an unrelated target.
    const config = readFileSync('vite.config.ts', 'utf8');
    const match = config.match(/target:\s*(\[[^\]]+\])/);
    expect(match).not.toBeNull();
    const target: string[] = JSON.parse(match![1]);
    expect(target).toContain('chrome90');
    const source = 'class Example { static { globalThis.result = 42; } }';
    expect(() => parse(source, { ecmaVersion: 2021 })).toThrow();
    // esbuild needs Node's own TextEncoder/Uint8Array realm, not jsdom's.
    const code = execFileSync(process.execPath, ['--input-type=module', '-e',
      `import { transform } from 'esbuild'; const {code} = await transform(${JSON.stringify(source)}, {target:${JSON.stringify(target)}, minify:true}); process.stdout.write(code);`,
    ], { encoding: 'utf8' });
    expect(() => parse(code, { ecmaVersion: 2021 })).not.toThrow();
    const scope = { result: 0 };
    new Function('globalThis', code)(scope);
    expect(scope.result).toBe(42);
  });
});