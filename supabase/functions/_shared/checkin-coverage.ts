export interface CheckInConcern { id: string; label: string; evidence: string; covered: boolean }

/** A model's "done" cannot overrule a selected area or an unresolved concern. */
export function checkInCoverage(areas: string[], addressed: unknown, concerns: CheckInConcern[], explicitFinish: boolean) {
  const coveredAreas = new Set(Array.isArray(addressed) ? addressed.filter((v): v is string => typeof v === 'string') : []);
  const missingAreas = [...new Set(areas)].filter((area) => !coveredAreas.has(area));
  const missingConcerns = concerns.filter((concern) => !concern.covered).map((concern) => concern.id);
  return { missingAreas, missingConcerns, canFinish: explicitFinish || (missingAreas.length === 0 && missingConcerns.length === 0) };
}
