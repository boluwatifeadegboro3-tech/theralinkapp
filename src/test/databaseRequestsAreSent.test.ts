import { describe, expect, it } from 'vitest';
import ts from 'typescript';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * A Supabase request is only sent once something waits for it. Written as a
 * bare statement (or `void supabase...`) it is built and thrown away, and
 * nothing is ever saved. Await it, or end it with `.then(...)`.
 */
function neverSent(file: string, text: string): string[] {
  const found: string[] = [];
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const visit = (node: ts.Node) => {
    if (ts.isExpressionStatement(node)) {
      let e: ts.Expression = node.expression;
      while (ts.isVoidExpression(e) || ts.isParenthesizedExpression(e)) e = e.expression;
      const code = ts.isCallExpression(e) ? e.getText() : '';
      if (/^\(*supabase\b/.test(code) && /\.(from|rpc)\b/.test(code) && !/\.(then|catch|finally)\(/.test(code)) {
        found.push(`${file}:${source.getLineAndCharacterOfPosition(node.getStart()).line + 1}`);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

function scan(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return scan(path);
    if (!/\.tsx?$/.test(entry.name) || /\.test\./.test(entry.name)) return [];
    const text = readFileSync(path, 'utf8');
    return text.includes('supabase') ? neverSent(path, text) : [];
  });
}

describe('database requests', () => {
  it('recognises one that is never sent', () => {
    expect(neverSent('a.ts', "void supabase.from('x').insert({});")).toHaveLength(1);
    expect(neverSent('a.ts', "async () => { await supabase.from('x').insert({}); }; void supabase.from('x').insert({}).then(() => undefined);")).toHaveLength(0);
  });

  it('are all awaited or followed by .then', () => {
    expect(scan(join(process.cwd(), 'src'))).toEqual([]);
  }, 60_000);
});
