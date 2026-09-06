/**
 * Single place that formats a therapist's identity, so no surface ever invents
 * a name or a title. A title is only ever shown when the therapist has saved
 * one on their own profile.
 */
export interface TherapistNameSource {
  professional_title?: string | null;
  public_display_name?: string | null;
  nickname?: string | null;
}

export function therapistDisplayName(
  profile: TherapistNameSource | null | undefined,
  fallback = 'there',
): string {
  const name = (profile?.public_display_name || profile?.nickname || '').trim();
  return name || fallback;
}

export function therapistFullName(
  profile: TherapistNameSource | null | undefined,
  fallback = 'there',
): string {
  const name = therapistDisplayName(profile, '');
  if (!name) return fallback;
  const title = (profile?.professional_title || '').trim();
  return title ? `${title} ${name}` : name;
}

export function therapistInitials(profile: TherapistNameSource | null | undefined): string {
  const name = therapistDisplayName(profile, '');
  const parts = name.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return (parts[0]![0]! + parts[parts.length - 1]![0]!).toUpperCase();
}
