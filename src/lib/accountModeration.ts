/**
 * Whether an account-level ban/suspension (set by admin_set_user_moderation,
 * distinct from circle-level moderation) should lock the person out of the
 * app right now. A suspension is time-boxed -- once suspended_until is in
 * the past, access resumes on its own; a ban has no suspended_until set and
 * never expires on its own.
 */
export function isAccountLocked(profile: { is_banned: boolean; suspended_until: string | null } | null): boolean {
  if (!profile) return false;
  if (profile.is_banned) return true;
  if (profile.suspended_until && new Date(profile.suspended_until) > new Date()) return true;
  return false;
}
