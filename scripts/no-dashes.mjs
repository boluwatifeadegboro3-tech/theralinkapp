#!/usr/bin/env node
/**
 * Fails on em-dashes (—, U+2014) and en-dashes (–, U+2013) inside
 * user-facing strings across the codebase. Date ranges like `2020–2024`
 * or standalone code punctuation may be allow-listed with a
 * `// no-dashes-allow` comment on the same or previous line.
 *
 * Usage:
 *   node scripts/no-dashes.mjs            # exit 1 on any hit
 *   node scripts/no-dashes.mjs --report   # only list hits, exit 0
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const ROOTS = ['src', 'supabase/functions'];
const EXTS = new Set(['.ts', '.tsx', '.js', '.jsx', '.json', '.md', '.html']);
const SKIP_DIRS = new Set(['node_modules', 'dist', 'build', '.next', 'coverage']);
const ALLOW_TAG = 'no-dashes-allow';

function* walk(dir) {
  let entries;
  try { entries = readdirSync(dir); } catch { return; }
  for (const entry of entries) {
    if (SKIP_DIRS.has(entry)) continue;
    const p = join(dir, entry);
    const st = statSync(p);
    if (st.isDirectory()) yield* walk(p);
    else if (EXTS.has(extname(p))) yield p;
  }
}

const hits = [];
for (const root of ROOTS) {
  for (const file of walk(root)) {
    const src = readFileSync(file, 'utf8');
    const lines = src.split(/\r?\n/);
    lines.forEach((line, i) => {
      if (line.includes(ALLOW_TAG)) return;
      if (i > 0 && lines[i - 1].includes(ALLOW_TAG)) return;
      // Only flag em/en dashes. Ignore triple `---` markdown rules.
      if (line.replace(/^-{3,}$/, '').match(/[\u2013\u2014]/)) {
        hits.push(`${file}:${i + 1}: ${line.trim()}`);
      }
    });
  }
}

const reportOnly = process.argv.includes('--report');
if (hits.length) {
  console.log(`Found ${hits.length} em/en dash occurrences:\n`);
  for (const h of hits) console.log(h);
  if (!reportOnly) process.exit(1);
}
