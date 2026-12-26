/* eslint-disable @typescript-eslint/no-explicit-any -- profile rows are wider than the generated types */
export type ProfileRow = Record<string, any>;
export type SectionKey = 'identity' | 'clinical' | 'fit' | 'fees' | 'availability' | 'credentials';
export const SECTION_KEYS: SectionKey[] = ['identity', 'clinical', 'fit', 'fees', 'availability', 'credentials'];

/** Turns a saved list, or what is being typed one per line, into clean entries. */
export function toList(v: unknown, split = /[\n;]+/): string[] {
  const items = Array.isArray(v) ? v.map(String) : typeof v === 'string' ? v.split(split) : [];
  return items.map((s) => s.trim()).filter(Boolean);
}

const text = (v: unknown) => (typeof v === 'string' ? v.trim() : v) || null;
const list = (v: unknown) => toList(v);
const flag = (v: unknown) => !!v;
const num = (v: unknown) => v ?? null;
const links = (v: any) => {
  const kept = Object.fromEntries(Object.entries(v || {}).filter(([, url]) => typeof url === 'string' && url.trim()));
  return Object.keys(kept).length ? kept : null;
};

type Clean = (v: unknown) => unknown;
const FIELDS: Record<Exclude<SectionKey, 'availability'>, Record<string, Clean>> = {
  identity: {
    photo: text, nickname: text, professional_title: text, public_pronouns: text, short_bio: text, therapist_bio: text,
    profile_banner_url: text, intro_video_url: text, website_url: text, public_city: text, public_country: text,
  },
  clinical: {
    therapist_how_i_work: text, therapist_modalities: list, public_style_descriptors: list, first_session_expectations: text,
    welcome_message: text, treatment_philosophy: text, public_what_to_expect: text, therapy_types: list, accessibility_notes: text,
  },
  fit: {
    therapist_specialties: list, public_client_types: list, who_i_work_with: text, public_good_fit_if: list,
    min_client_age: num, max_client_age: num, cultural_expertise: list, lgbtq_affirming: flag, faith_based: flag,
    accepted_client_countries: list, client_location_note: text,
  },
  fees: {
    session_length_minutes: num, session_formats: list, free_consultation: flag, evening_weekend_availability: flag,
    sliding_scale: flag, sliding_scale_note: text, therapist_fees_note: text, cancellation_policy: text,
    insurance_accepted: (v) => toList(v, /[,;\n]+/), timezone: text, response_time_hours: num,
  },
  credentials: {
    education_details: text, professional_memberships: list, public_qualifications: list, public_years_experience: num,
    years_licensed: num, additional_certifications: text, awards: text, publications: text, practice_website: text, social_links: links,
  },
};

/** Drafts an admin checks before clients see them: saved beside the live words, never over them. */
const CHECKED_FIRST = ['welcome_message', 'treatment_philosophy', 'cultural_expertise', 'profile_banner_url'];

/** What the therapist edits: their latest draft where one is waiting, and the photo clients see. */
export function toEditable(row: ProfileRow): ProfileRow {
  const p: ProfileRow = { ...row };
  for (const k of CHECKED_FIRST) if (p[`${k}_pending`] != null) p[k] = p[`${k}_pending`];
  p.photo = p.public_photo_url || p.therapist_avatar_url || p.avatar_url || null;
  return p;
}

/**
 * Only the fields that were changed in a section, ready to save. Empty means
 * there is nothing to save. Sending untouched fields would ask an admin to
 * check wording nobody edited.
 */
export function changedPayload(section: SectionKey, now: ProfileRow, saved: ProfileRow): ProfileRow {
  const out: ProfileRow = {};
  if (section === 'availability') return out;
  for (const [k, clean] of Object.entries(FIELDS[section])) {
    const value = clean(now[k]);
    if (JSON.stringify(value) === JSON.stringify(clean(saved[k]))) continue;
    if (k === 'photo') { out.public_photo_url = value; out.therapist_avatar_url = value; continue; }
    out[CHECKED_FIRST.includes(k) ? `${k}_pending` : k] = value;
    // Clients are shown the public copy first where one exists, so a change
    // has to reach it too or it never appears on the profile.
    if (k === 'nickname' && value) out.public_display_name = value;
    if (k === 'therapist_bio' && saved.public_bio) out.public_bio = value;
    if (k === 'therapist_specialties' && saved.public_focus_areas) out.public_focus_areas = value;
  }
  return out;
}

/** Clients are shown public_accepting_clients first, then therapist_available. */
export const isTakingClients = (p: ProfileRow): boolean => p.public_accepting_clients ?? p.therapist_available ?? true;

export interface HoursSlot { day_of_week: number; start_time: string; end_time: string }

/** "Mon, Tue, Wed · 09:00–17:00"; the times only when every day has the same ones. */
export function hoursSummary(slots: HoursSlot[], dayName: (day: number) => string): string {
  const byDay = new Map<number, string[]>();
  for (const s of slots) byDay.set(s.day_of_week, [...(byDay.get(s.day_of_week) ?? []), `${s.start_time.slice(0, 5)}–${s.end_time.slice(0, 5)}`]);
  const days = [...byDay.keys()].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7));
  if (!days.length) return '';
  const times = new Set(days.map((d) => byDay.get(d)!.sort().join(', ')));
  return days.map(dayName).join(', ') + (times.size === 1 ? ` · ${[...times][0]}` : '');
}
