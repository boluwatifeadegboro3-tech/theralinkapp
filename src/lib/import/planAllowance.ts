/** Imported clients count toward the plan's client limit (owner's rule, 2026-12-08). */
export const IMPORTS_COUNT_TOWARD_PLAN = true;

/**
 * How many of `wanted` rows the plan still has room for.
 * `remaining` is null on unlimited plans and undefined while the plan is unknown
 * (the server still enforces the limit either way).
 */
export function importAllowance(wanted: number, remaining: number | null | undefined): { allowed: number; overLimit: number } {
  if (!IMPORTS_COUNT_TOWARD_PLAN || remaining == null) return { allowed: wanted, overLimit: 0 };
  const allowed = Math.max(0, Math.min(wanted, remaining));
  return { allowed, overLimit: wanted - allowed };
}
