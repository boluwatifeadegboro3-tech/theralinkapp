export type TextTree = { [key: string]: unknown };

const isTree = (value: unknown): value is TextTree =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** A copy of `base` with every text in `changes` replacing the one below it. Lists are replaced whole. */
export function applyOver(base: TextTree, changes: TextTree | undefined): TextTree {
  if (!changes) return base;
  const out: TextTree = { ...base };
  for (const [key, value] of Object.entries(changes)) {
    const below = out[key];
    out[key] = isTree(value) && isTree(below) ? applyOver(below, value) : value;
  }
  return out;
}

/** What `applyOver` needs to turn `base` into `full`; undefined when nothing differs. */
export function differences(base: unknown, full: unknown): unknown {
  if (!isTree(base) || !isTree(full)) return JSON.stringify(base) === JSON.stringify(full) ? undefined : full;
  const out: TextTree = {};
  for (const [key, value] of Object.entries(full)) {
    const changed = differences(base[key], value);
    if (changed !== undefined) out[key] = changed;
  }
  return Object.keys(out).length ? out : undefined;
}
