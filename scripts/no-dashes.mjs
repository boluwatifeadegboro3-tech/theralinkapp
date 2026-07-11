#!/usr/bin/env node
/**
 * Fails on em-dashes (—) and en-dashes (–) inside USER-FACING text.
 *
 * Scans:
 *   - src/i18n/locales/**\/*.json         (every string is user copy)
 *   - src/**\/*.{ts,tsx}                  (only string literals & JSX text)
 *   - supabase/functions/**\/*.ts         (only string literals — email HTML etc.)
 *
 * Skips:
 *   - Code comments (// … and /* … *\/)
 *   - Regex literals & template placeholders' code portions
 *   - Lines with a trailing `// no-dashes-allow` comment
 *   - Markdown horizontal rules (`---`)
 *
 * Usage:
 *   node scripts/no-dashes.mjs            # exit 1 on any hit
 *   node scripts/no-dashes.mjs --report   # only list hits, exit 0
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const ROOTS = ['src', 'supabase/functions'];
const EXTS = new Set(['.ts', '.tsx', '.json']);
const SKIP_DIRS = new Set(['node_modules', 'dist', 'build', '.next', 'coverage']);
const ALLOW_TAG = 'no-dashes-allow';
const DASH_RE = /[\u2013\u2014]/;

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

/**
 * Extract only the "text" portions of a line:
 *   - JSON: the whole line is treated as data.
 *   - TS/TSX: string literals ('…', "…", `…`) and JSX text.
 *     Line comments (`//`) and block comments are stripped.
 */
function extractUserText(line, ext) {
  if (ext === '.json') return line;
  // Strip line comments (but keep string contents intact by walking manually).
  let out = '';
  let i = 0;
  let inStr = null; // '"' | "'" | '`'
  while (i < line.length) {
    const c = line[i];
    const next = line[i + 1];
    if (inStr) {
      out += c;
      if (c === '\\') { out += next ?? ''; i += 2; continue; }
      if (c === inStr) inStr = null;
      i += 1;
      continue;
    }
    if (c === '/' && next === '/') break;               // line comment
    if (c === '/' && next === '*') {                    // block comment on line
      const end = line.indexOf('*/', i + 2);
      if (end === -1) return out;
      i = end + 2;
      continue;
    }
    if (c === '"' || c === "'" || c === '`') { inStr = c; out += c; i += 1; continue; }
    out += c;
    i += 1;
  }
  return out;
}

const hits = [];
for (const root of ROOTS) {
  for (const file of walk(root)) {
    // Skip auto-generated types & mocks.
    if (file.includes('/integrations/supabase/types')) continue;
    if (file.includes('/test/') || file.includes('/__tests__/')) continue;
    const src = readFileSync(file, 'utf8');
    const lines = src.split(/\r?\n/);
    const ext = extname(file);
    let inBlockComment = false;
    lines.forEach((line, i) => {
      if (line.includes(ALLOW_TAG)) return;
      if (i > 0 && lines[i - 1].includes(ALLOW_TAG)) return;
      let scanLine = line;
      if (ext !== '.json') {
        if (inBlockComment) {
          const end = line.indexOf('*/');
          if (end === -1) return;
          scanLine = line.slice(end + 2);
          inBlockComment = false;
        }
        const openIdx = scanLine.lastIndexOf('/*');
        const closeIdx = scanLine.lastIndexOf('*/');
        if (openIdx !== -1 && (closeIdx === -1 || closeIdx < openIdx)) {
          inBlockComment = true;
          scanLine = scanLine.slice(0, openIdx);
        }
        scanLine = extractUserText(scanLine, ext);
      }
      if (/^-{3,}$/.test(scanLine.trim())) return; // markdown rule
      // Ignore numeric ranges (e.g. 2–3, 18–24, 1–10) — the user's exception.
      const scrubbed = scanLine.replace(/\d\s*[\u2013\u2014]\s*\d/g, '');
      if (DASH_RE.test(scrubbed)) {
        hits.push(`${file}:${i + 1}: ${line.trim()}`);
      }
    });
  }
}

const reportOnly = process.argv.includes('--report');
if (hits.length) {
  console.log(`Found ${hits.length} em/en dash occurrences in user-facing strings:\n`);
  for (const h of hits) console.log(h);
  if (!reportOnly) process.exit(1);
} else {
  console.log('No em/en dashes found in user-facing strings.');
}
