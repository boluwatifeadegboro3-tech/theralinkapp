#!/usr/bin/env node
/**
 * Rewrite em dashes (—) and en dashes (–) in USER-FACING strings.
 *
 * Rules (applied inside string literals & JSON values only):
 *   " — "        → ". "                (mid-sentence break becomes new sentence)
 *   " —"         → "."                 (trailing em dash)
 *   "— "         → ". "                (leading em dash)
 *   "—"          → "."                 (bare em dash)
 *   " – "        → ", "                (en dash mid-sentence becomes comma)
 *   " –" | "– "  → ", "
 *   "–" between digits (2020–2024)     → left untouched (date/number range)
 *   "–"          → ", "                (fallback)
 *
 * Scans:
 *   - src/i18n/locales/**\/*.json
 *   - src/**\/*.{ts,tsx}     (string literals & JSX text)
 *   - supabase/functions/**\/*.ts
 *
 * Idempotent; safe to re-run.
 */
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const ROOTS = ['src', 'supabase/functions'];
const EXTS = new Set(['.ts', '.tsx', '.json']);
const SKIP_DIRS = new Set(['node_modules', 'dist', 'build', '.next', 'coverage']);

function* walk(dir) {
  let entries;
  try { entries = readdirSync(dir); } catch { return; }
  for (const e of entries) {
    if (SKIP_DIRS.has(e)) continue;
    const p = join(dir, e);
    const st = statSync(p);
    if (st.isDirectory()) yield* walk(p);
    else if (EXTS.has(extname(p))) yield p;
  }
}

function rewriteText(txt) {
  return txt
    // em dash variations
    .replace(/\s+—\s+/g, '. ')
    .replace(/\s+—/g, '.')
    .replace(/—\s+/g, '. ')
    .replace(/—/g, '.')
    // en dash between digits stays (date range)
    .replace(/(\D)\s+–\s+(\D)/g, '$1, $2')
    .replace(/(\D)\s+–/g, '$1,')
    .replace(/–\s+(\D)/g, ', $1')
    .replace(/([^\d])–([^\d])/g, '$1, $2');
}

/**
 * TS/TSX: rewrite only inside string literals ('…', "…", `…`, including JSX
 * attribute strings) and inside JSX text nodes. We approximate JSX text as
 * "anything outside a string literal and outside a `<Tag …>` opener".
 */
function processCode(src) {
  let out = '';
  let i = 0;
  let inStr = null; // quote char
  let strStart = -1;
  let inLine = false; // //
  let inBlock = false; // /* */
  while (i < src.length) {
    const c = src[i];
    const n = src[i + 1];
    if (inLine) {
      out += c;
      if (c === '\n') inLine = false;
      i++; continue;
    }
    if (inBlock) {
      out += c;
      if (c === '*' && n === '/') { out += n; inBlock = false; i += 2; continue; }
      i++; continue;
    }
    if (inStr) {
      if (c === '\\') { out += c + (n ?? ''); i += 2; continue; }
      if (c === inStr) {
        // close string; rewrite its interior
        const raw = src.slice(strStart + 1, i);
        out += rewriteText(raw) + c;
        inStr = null;
        i++;
        continue;
      }
      i++;
      continue;
    }
    if (c === '/' && n === '/') { inLine = true; out += c; i++; continue; }
    if (c === '/' && n === '*') { inBlock = true; out += c + n; i += 2; continue; }
    if (c === '"' || c === "'" || c === '`') { inStr = c; strStart = i; out += c; i++; continue; }
    out += c;
    i++;
  }
  // Second pass: JSX text nodes (`>…dash…<`) outside of code strings.
  out = out.replace(/>([^<>{}]*[\u2013\u2014][^<>{}]*)</g, (_m, txt) => `>${rewriteText(txt)}<`);
  return out;
}

function processJson(src) {
  // JSON: values are already text. Just walk strings safely.
  let obj;
  try { obj = JSON.parse(src); } catch { return src; }
  const walkVal = (v) => {
    if (typeof v === 'string') return rewriteText(v);
    if (Array.isArray(v)) return v.map(walkVal);
    if (v && typeof v === 'object') {
      const o = {};
      for (const k of Object.keys(v)) o[k] = walkVal(v[k]);
      return o;
    }
    return v;
  };
  return JSON.stringify(walkVal(obj), null, 2) + '\n';
}

let changed = 0;
for (const root of ROOTS) {
  for (const file of walk(root)) {
    if (file.includes('/integrations/supabase/types')) continue;
    if (file.includes('/test/') || file.includes('/__tests__/')) continue;
    const src = readFileSync(file, 'utf8');
    const ext = extname(file);
    const out = ext === '.json' ? processJson(src) : processCode(src);
    if (out !== src) {
      writeFileSync(file, out);
      changed++;
    }
  }
}
console.log(`Rewrote dashes in ${changed} file(s).`);
