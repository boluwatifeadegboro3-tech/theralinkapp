/**
 * profiles.country holds either a free-text country name or one of the region
 * codes used by the onboarding "Region" picker. Founder-facing surfaces must
 * never show a raw code, so everything is resolved to a readable label here.
 */
const REGION_LABELS: Record<string, string> = {
  UK_IE: 'United Kingdom & Ireland',
  US_CA: 'United States & Canada',
  EU: 'Europe',
  AF: 'Africa',
  ME: 'Middle East',
  AS: 'Asia',
  OC: 'Oceania',
  LATAM: 'Latin America',
};

export function formatRegion(value?: string | null): string {
  const raw = (value ?? '').trim();
  if (!raw) return 'Not shared';
  return REGION_LABELS[raw.toUpperCase()] ?? raw;
}
