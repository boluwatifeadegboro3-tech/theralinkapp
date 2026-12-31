/**
 * What someone was doing on the organisation set-up page before they had an
 * account: joining with a code, or setting one up. Kept on the device for a
 * day so the confirmation email can open in another tab and still lead back.
 * The theralink_draft_ prefix is swept on sign-out.
 */
const KEY = 'theralink_draft_organisation_v1';
const DAY = 24 * 60 * 60 * 1000;

export interface OrganisationDraft {
  code?: string;
  name?: string;
  type?: string;
  seats?: number;
}
type Stored = OrganisationDraft & { savedAt: number; returned?: boolean };

const text = (v: unknown, max: number) => (typeof v === 'string' && v.trim() ? v.slice(0, max) : undefined);

function read(now: number): Stored | null {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (!d || !Number.isFinite(d.savedAt) || d.savedAt > now || now - d.savedAt >= DAY) {
      localStorage.removeItem(KEY);
      return null;
    }
    return {
      savedAt: d.savedAt,
      returned: d.returned === true,
      code: text(d.code, 24)?.replace(/[^A-Z0-9]/g, ''),
      name: text(d.name, 200),
      type: text(d.type, 40),
      seats: Number.isInteger(d.seats) && d.seats > 0 ? d.seats : undefined,
    };
  } catch {
    return null;
  }
}
const write = (d: Stored) => {
  try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* blocked storage */ }
};

export const readOrganisationDraft = (now = Date.now()): OrganisationDraft | null => read(now);
export const saveOrganisationDraft = (draft: OrganisationDraft, now = Date.now()) => write({ ...draft, savedAt: now });
export function clearOrganisationDraft() {
  try { localStorage.removeItem(KEY); } catch { /* blocked storage */ }
}

/** Never `code=`: on any page that reads as a password-reset link and leads there instead. */
export const joinPath = (code: string) => `/enterprise/setup?join=1&invite=${encodeURIComponent(code)}`;
export const RESUME_PATH = '/enterprise/setup?resume=1';

/** Where a new account goes back to, once: after that, leaving the page is their choice. */
export function organisationReturn(now = Date.now()): string | null {
  const d = read(now);
  if (!d || d.returned) return null;
  if (d.code) return joinPath(d.code);
  return d.name ? RESUME_PATH : null;
}
export function markOrganisationReturned(now = Date.now()) {
  const d = read(now);
  if (d && !d.returned) write({ ...d, returned: true });
}
