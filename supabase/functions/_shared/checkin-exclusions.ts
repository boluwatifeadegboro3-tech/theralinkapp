// Step identifiers are data, never instructions. Preserve rule/catalogue slugs
// while rejecting prose, delimiters, excessive lengths and oversized arrays.
export function parseCheckinExclusions(value: unknown): string[] {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > 100) throw new Error('Invalid step identifiers');
  if (value.some((id) => typeof id !== 'string' || !/^[a-z0-9][a-z0-9_-]{0,79}$/i.test(id))) {
    throw new Error('Invalid step identifiers');
  }
  return [...new Set(value)];
}